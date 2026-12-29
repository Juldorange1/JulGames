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
epave:`
// épaves géantes couchées au fond de la mer
float coque(vec2 q,float g){ // proue et bordés : >0 à l'intérieur
  float L=.92; float t=clamp((q.x+L)/(2.*L),0.,1.); float bas=-.17*pow(sin(3.1416*clamp(t*.92+.04,0.,1.)),.45); float ht=.10+.16*pow(abs(2.*t-1.),2.6); return min(min(q.y-bas,ht-q.y),L-abs(q.x)+.12*q.y); }
vec3 scene(vec2 p){
  vec3 c=mix(uC*.75,mix(uB,uA,.30)*.62,smoothstep(-.45,.55,p.y)); vec2 q=p-uSo;
  float an=atan(q.x,-q.y); float ra=fbm3(vec2(an*9.+uT*.06,uT*.05))*fbm3(vec2(an*21.-uT*.04,3.)); c+=uA*ra*1.25*smoothstep(1.7,.1,length(q))*smoothstep(-.6,.4,p.y);
  relief(c,p,.04,.9,-.28,.34,mix(uB,uC,.45)*.48,uA*.10,2.);
  for(int i=0;i<2;i++){ float fi=float(i); float par=.085+.10*fi, pas=3.1-.5*fi, x=p.x+uS*par+fi*1.7; float id=floor(x/pas); vec4 h=h4(vec2(id,fi*9.+21.)); vec2 w=vec2((fract(x/pas)-.5)*pas,p.y+.27-.05*fi); w=rot((h.x-.5)*.42)*w*(1.12-.25*fi); vec3 brume=mix(uB,uA,.3)*(.40-.16*fi);
    float k=coque(w,h.y); float sh=smoothstep(0.,.006,k); vec3 bo=mix(vec3(.16,.105,.07),uC*1.7,.45)*(.45+.9*fbm(vec2(w.x*7.,w.y*46.))); bo*=1.-.45*smoothstep(.40,.5,abs(fract(w.y*21.)-.5)); bo*=.6+.8*smoothstep(-.17,.2,w.y); bo=mix(bo,uB*.50,smoothstep(.52,.68,fbm(w*8.+2.))*.8); bo+=uA*.10*smoothstep(.02,.0,k);
    float tr=smoothstep(.50,.53,fbm(w*vec2(4.,5.)+h.z*20.)+.10*smoothstep(.15,-.1,w.y)-.06); float co=step(.40,abs(fract(w.x*11.)-.5)); bo=mix(bo,uC*.28,tr*(1.-co*.75)); // brèches et membrures
    vec2 hu=vec2((fract(w.x*6.5)-.5)/6.5,w.y-.055); float hb=length(hu); bo=mix(bo,mix(uA,vec3(1.),.2)*.40*(.5+.5*sin(uT*.7+floor(w.x*6.5)*2.)),smoothstep(.019,.015,hb)*.8); bo*=1.-.6*smoothstep(.005,.0,abs(hb-.021));
    c=mix(c,mix(bo,brume,.40-.22*fi),sh);
    for(int j=0;j<3;j++){ float fj=float(j); vec4 m=h4(vec2(id*3.+fj,fi*7.+90.)); float mx=-.50+.5*fj+(m.x-.5)*.1, mh=.36+.22*m.y; vec2 v=vec2(w.x-mx-(w.y)*(m.z-.5)*.5,w.y); float ma=step(abs(v.x),.011*(1.2-v.y))*step(.0,v.y)*step(v.y,mh); ma=max(ma,step(abs(v.y-mh*.62-v.x*(m.w-.5)*.5),.007)*step(abs(v.x),.17)); float vo=step(abs(v.x),.15)*step(abs(v.y-mh*.42-.01*sin(v.x*20.+uT)),.085)*step(.50,fbm(v*vec2(9.,15.)+m.x*30.)); c=mix(c,mix(uC*.9,brume,.45-.2*fi),max(ma,vo*.62)*.92); float gr=step(abs(abs(v.x)-(mh-v.y)*.42),.0022)*step(.05,v.y)*step(v.y,mh); c=mix(c,brume*.8,gr*.6); }
  }
  // sable, algues et canons
  { float x=p.x+uS*.36; float hs=-.40+.05*fbm3(vec2(x*1.4,3.)); float d=hs-p.y; float m=smoothstep(0.,.004,d); vec3 sa=mix(uC*1.5,mix(vec3(.42,.36,.24),uB,.5)*.62,.6)*(.55+.55*fbm(vec2(x*9.,p.y*40.)))*(1.-.5*smoothstep(0.,.12,d)); sa+=uA*.16*pow(1.-abs(2.*fbm3(vec2(x*3.+uT*.2,p.y*14.))-1.),6.); c=mix(c,sa,m);
    float id=floor(x/.11); vec4 h=h4(vec2(id,37.)); float y=p.y-hs+.02; float fx=(fract(x/.11)-.5)*.11+.020*sin(y*18.-uT*1.3+h.x*9.)*smoothstep(0.,.2,y); float ht=.10+.22*h.y; float al=step(.45,h.z)*step(0.,y)*step(y,ht)*step(abs(fx),.010*(1.-y/ht)+.002); c=mix(c,mix(uC,uB,.4)*(.35+1.1*y/ht),al*.9); }
  // bulles et plancton
  for(int i=0;i<3;i++){ float fi=float(i), s=6.+fi*6.; vec2 g=vec2(p.x*s+uS*s*.4+.3*sin(uT+p.y*5.),p.y*s-uT*(.5+.25*fi)); vec2 id=floor(g), f=fract(g)-.5; vec4 h=h4(id+fi*40.+7.); f-=(h.xy-.5)*.6; float d=length(f), R=.05+.11*h.w; c+=uA*step(h.z,.16)*(.55*smoothstep(.018,.0,abs(d-R))+.5*smoothstep(R*.35,0.,length(f-vec2(-R,R)*.35))); }
  return c;
}`,
gueule:`
// à l'intérieur de la gueule : anneaux de chair qui palpitent autour de la gorge
vec3 scene(vec2 p){
  vec2 q=p-uSo; q.y*=1.12; float a=atan(q.y,q.x); float bat=.5+.5*sin(uT*2.1); float r=length(q)*(1.+.05*sin(a*3.+uT*.6)+.04*bat*sin(a*5.-1.)); float z=.42/(r+.05)+uS*.55+uT*.16;
  float an=fract(z*1.5), id=floor(z*1.5); float rep=fbm(vec2(a*3.2+id*3.,z*3.)); float bou=pow(sin(3.1416*an),.55)*(.75+.45*rep); float pli=1.-.55*pow(abs(sin(a*9.+rep*4.+id)),9.);
  vec3 chair=mix(uC*1.9,mix(uB,vec3(.75,.16,.17),.35)*.62,bou)*pli; float lu=smoothstep(.0,.55,r)*(.45+.55*smoothstep(1.1,.35,r)); vec3 c=chair*lu*1.25;
  // veines et reflets mouillés
  float ve=1.-abs(2.*fbm(vec2(a*4.+rep,z*2.1))-1.); c=mix(c,mix(uC,vec3(.28,.03,.10),.6)*lu,smoothstep(.90,.985,ve)*.75); c+=mix(uA,vec3(1.),.45)*pow(max(0.,bou*pli-.62)*2.2,4.)*lu*(.30+.25*n(vec2(a*14.,z*9.)));
  // gorge noire, lueur au fond
  c*=smoothstep(.03,.26,r); c+=uA*.16*exp(-r*r*70.)*(.6+.4*bat);
  // filets de salive
  for(int i=0;i<5;i++){ float fi=float(i); float x=-.9+.42*fi+.13*sin(fi*7.)-fract(uS*.12+fi*.31)*.5; float e=.0035+.008*pow(abs(p.y)*2.,2.); float d=abs(p.x-x-.02*sin(p.y*5.+uT+fi)); c+=mix(uA,vec3(1.),.6)*smoothstep(e,e*.2,d)*.16; }
  return c;
}`,
enfer:`
// les Enfers : soleil noir couronné de feu, citadelles hérissées, chutes de lave, lac en fusion
vec3 braiseE(float t){ return mix(mix(uC*.9,uB*1.05,smoothstep(.05,.45,t)),mix(uA,vec3(1.,.93,.75),.25)*1.05,smoothstep(.45,1.,t)); }
vec3 scene(vec2 p){
  vec2 q=p-uSo; float r=length(q), an=atan(q.y,q.x); float f=fbm(p*vec2(1.6,2.8)+vec2(uS*.05+uT*.03,-uT*.05)), f2=fbm(p*vec2(3.2,5.)+f*2.2+vec2(uT*.05,-uT*.10));
  vec3 c=mix(uC*.8,uB*.42,smoothstep(.45,-.40,p.y)*.75+.25*f); c=mix(c,uC*.45,smoothstep(.42,.72,f2)*.75); c+=mix(uB,uA,.3)*pow(f2,3.)*.9*exp(-r*1.8);
  // soleil noir : disque vide, couronne de flammes
  { float R=.150, la=fbm(vec2(an*2.6+uT*.10,r*7.-uT*.55)), lb=fbm3(vec2(an*7.-uT*.2,r*16.-uT*1.2)); float k=(r-R)/(.10+.16*la); float co=smoothstep(1.,0.,k)*smoothstep(-.02,.03,r-R)*(.45+.9*lb); c+=braiseE(clamp(co*1.1,0.,1.))*co*.85; c+=mix(uB,uA,.5)*.030/(r*r*3.+.06); float di=smoothstep(R+.004,R-.004,r); c=mix(c,uC*.16,di); c+=uA*.9*smoothstep(.010,.0,abs(r-R))*(.6+.4*lb); }
  // citadelles : flèches, créneaux, fenêtres ardentes
  for(int i=0;i<3;i++){ float fi=float(i), pas=.105+.055*fi, x=p.x+uS*(.05+.07*fi)+fi*3.7; float id=floor(x/pas); float ba=-.30-.045*fi+.07*fbm3(vec2(x*1.3,fi*5.)), m=smoothstep(0.,.004,ba-p.y), fen=0.;
    for(int j=-1;j<=1;j++){ float g=id+float(j); vec4 h=h4(vec2(g,fi*9.+411.)); if(h.w<.28) continue; float fx=x-(g+.5+(h.y-.5)*.5)*pas, ht=ba+.06+(.30-.03*fi)*h.x*h.x+.04, w=pas*(.16+.14*h.z); float y=p.y-ht; float corps=step(abs(fx),w*(1.+.25*smoothstep(-.02,0.,y)*step(y,0.)))*step(y,0.); float toit=step(0.,y)*step(abs(fx),w*1.2*(1.-y/(.07+.16*h.y))*step(y,.07+.16*h.y)); float pic=step(abs(fx),.0016)*step(y,.10+.20*h.y)*step(0.,y); m=max(m,max(max(corps,toit),pic)); vec2 fg=vec2(fract(fx/w*1.5+.5)-.5,fract(p.y*(34.-6.*fi))-.5); vec4 hf=h4(vec2(floor(fx/w*1.5+.5)+g*5.,floor(p.y*(34.-6.*fi))+fi*31.)); fen+=corps*step(hf.x,.30)*smoothstep(.26,.12,abs(fg.x))*smoothstep(.36,.2,abs(fg.y))*(.6+.4*sin(uT*3.*hf.y+hf.z*20.)); }
    vec3 pi=mix(uC*.55,uB*.30,.62-.26*fi)*(.65+.6*fbm3(vec2(x*16.,p.y*22.))); pi+=uB*.34*smoothstep(.05,-.22,p.y-ba)*(1.-.2*fi); pi+=mix(uB,uA,.6)*min(fen,1.)*.80; c=mix(c,pi,m); }
  // chutes de lave entre les tours
  for(int i=0;i<2;i++){ float fi=float(i), pas=.95-.2*fi, x=p.x+uS*(.17+.08*fi)+fi*2.1; float id=floor(x/pas); vec4 h=h4(vec2(id,fi*3.+77.)); if(h.x<.35) continue; float fx=(fract(x/pas)-.5-(h.y-.5)*.4)*pas, w=.012+.022*h.z+.010*fi+.014*smoothstep(.1,-.4,p.y); float u=(fx+.010*sin(p.y*9.+h.w*9.))/w; float ro=smoothstep(3.4,2.4,abs(u)+1.2*fbm3(vec2(p.y*9.,id+fi))); c=mix(c,uC*.40*(.5+.9*fbm(vec2(x*18.,p.y*9.))),ro*.95); float fl=n(vec2(u*2.2+id,p.y*9.+uT*2.1))*.6+n(vec2(u*5.,p.y*21.+uT*4.2))*.4; float li=smoothstep(1.,.55,abs(u)); c=mix(c,braiseE(.45+.55*fl),li*.95); c+=mix(uB,uA,.35)*.20*exp(-abs(u)*.55); }
  // voûte de rocs suspendus
  { float x=p.x+uS*.22; float v=.43-.16*pow(abs(fract(x*1.7+.3*n(vec2(x*2.,3.)))*2.-1.),3.)-.06*fbm3(vec2(x*5.,2.)); float dd=p.y-v; float m=smoothstep(0.,.004,dd); c=mix(c,uC*.30*(.5+.8*fbm3(p*vec2(14.,10.)+x)),m); c+=uB*.45*m*exp(-dd*60.); }
  // lac en fusion
  float ho=-.36; if(p.y<ho){ float z=ho-p.y; vec2 s=vec2((p.x*.5+uS*.3)/(z+.05),log(z+.03)*3.2-uT*.12); float cr=fbm(s*1.5); float v=pow(1.-abs(2.*cr-1.),4.); c=mix(uC*.40,braiseE(.30+.7*v),.25+.7*v)*(.55+.6*n(s*5.+uT*.3)); c+=uB*exp(-z*30.)*.5; }
  // langues de feu au premier plan, braises qui montent
  { float x=p.x*3.2+uS*.9; float h=fbm(vec2(x,uT*.55))*.34+fbm3(vec2(x*3.1,uT*1.4))*.12-.60; float k=(h-p.y)/.16; float g=fbm(vec2(x*2.2,p.y*8.-uT*1.9)); float i=clamp(k,0.,1.)*smoothstep(.18,.62,g+.25*k); c+=braiseE(i)*i*.55; }
  for(int i=0;i<3;i++){ float fi=float(i); vec2 g=vec2(p.x*(7.+4.*fi)+uS*(1.8+fi)+.5*sin(uT*.8+p.y*5.+fi),p.y*(7.+4.*fi)-uT*(.55+.25*fi)); vec4 h=h4(floor(g)+fi*41.+300.); vec2 d=fract(g)-.5-(h.xy-.5)*.6; c+=mix(uA,vec3(1.,.75,.35),.4)*step(h.z,.26)*smoothstep(.060,.0,length(d))*(.5+.5*sin(uT*4.+h.w*30.)); }
  return c;
}
`,
tisse:`
// antre tendu de toiles géantes : fils de rosée, grottes profondes
float fil(float d,float e){ return smoothstep(e,e*.25,abs(d)); }
float toile(vec2 q,float g,float e){ float r=length(q), a=atan(q.y,q.x)+g; float N=14., k=a/TAU*N, id=floor(k), f=fract(k); vec4 h=h4(vec2(id+g*9.,71.)); float m=fil((f-.5-(h.x-.5)*.5)*TAU/N*r,e); float creux=.10*(1.-pow(abs(f*2.-1.),2.)); float rr=(r*(1.+creux))*15.; float vi=step(.10,r)*step(r,.62+.1*h.y)*step(.12,h4(vec2(id,floor(rr)+g*40.)).x); m=max(m*step(r,.80),fil((fract(rr)-.5)/15.,e*.8)*vi); return m; }
vec3 scene(vec2 p){
  vec2 q=p-uSo; float r=length(q); vec3 c=mix(uC*.75,uB*.40,smoothstep(1.1,.0,r)); c+=mix(uA,uB,.4)*(.018/(r*r+.07)); c*=.50+.85*fbm(p*2.1+vec2(uS*.05,uT*.02));
  // parois lointaines, percées de galeries
  { vec2 w=vec2(p.x*1.2+uS*.06,p.y); float f=fbm(w*2.4+3.); float tr=smoothstep(.60,.70,fbm(w*1.7+9.)); vec3 ro=mix(uC*1.5,uB*.40,f)*(.45+.9*smoothstep(.35,.0,abs(p.y)-.1)); c=mix(c,ro,.42*(1.-tr)); c*=1.-.5*tr; }
  // faisceau pâle
  float an=atan(q.x,-q.y); c+=uA*fbm3(vec2(an*8.+uT*.03,3.))*.34*smoothstep(1.3,.1,r)*smoothstep(.5,-.1,p.y-.2);
  // trois plans de toiles qui se balancent
  for(int i=0;i<3;i++){ float fi=float(i), pas=2.1-.35*fi, x=p.x+uS*(.07+.08*fi)+fi*.8; float id=floor(x/pas); vec4 h=h4(vec2(id,fi+55.)); vec2 w=vec2((fract(x/pas)-.5)*pas+(h.x-.5)*.35,p.y-(h.y-.5)*.45); w=rot((h.z-.5)*.8+.012*sin(uT*.8+id))*w*vec2(1.+.35*h.w,1.)*(1.15-.18*fi); w.y+=.012*sin(uT*1.1+w.x*5.); float e=.0026+.0009*fi; float m=toile(w,h.w*6.,e); float lu=.16+.95*pow(max(0.,1.-length(w-(uSo-p)*.3)*1.1),2.); float ro=pow(n(w*95.),7.)*m; c+=mix(uA,vec3(1.),.35)*(m*(.20+.10*fi)*lu+ro*1.6*(.5+.5*sin(uT*2.+w.x*40.))); }
  // stalactites drapées de soie
  for(int i=0;i<2;i++){ float fi=float(i); float x=p.x*(1.3-.3*fi)+uS*(.15+.22*fi)+fi*5.; float a=n(vec2(x*6.,fi+160.)), b=n(vec2(x*7.,fi+164.)); float H=.45-.22*pow(a,3.)-.05*fbm3(vec2(x*3.,1.)), B=-.45+.18*pow(b,3.)+.05*fbm3(vec2(x*4.,2.)); float d=max(p.y-H,B-p.y), m=smoothstep(0.,.005,d); float so=smoothstep(.55,.75,fbm3(vec2(x*9.,p.y*3.)))*smoothstep(.07,.0,d); vec3 ro=mix(uC*.8,uB*.20,.35)*(.4+.9*fbm(vec2(x*14.,p.y*7.)))+mix(uA,uB,.4)*exp(-max(d,0.)*55.)*.22+uA*so*.16; c=mix(c,mix(ro,uB*.22,.3-.3*fi),m); }
  // poussières de soie
  { vec2 g=vec2(p.x*9.+uS*3.,p.y*9.+uT*.25+sin(p.x*4.+uT*.6)*.3); vec2 id=floor(g), f=fract(g)-.5; vec4 h=h4(id+270.); f-=(h.xy-.5)*.7; c+=uA*step(h.z,.22)*smoothstep(.05,.0,length(f))*(.25+.35*sin(uT*2.+h.w*30.)); }
  return c;
}`,
jungle:`
vec3 scene(vec2 p){
  vec2 q=p-uSo; float r=length(q); vec3 so=mix(uA,vec3(1.,.93,.72),.5);
  vec3 c=mix(uB*.34,mix(uB,uA,.55)*.60,smoothstep(-.35,.45,p.y+.12*fbm3(p*2.+uS*.05))); c+=so*(.010/(r*r+.018));
  float an=atan(q.x,.12-q.y);
  for(int i=0;i<4;i++){ float fi=float(i); float e=2.1-.42*fi, par=.05+.085*fi; float br=1.-fi*.24; vec3 brume=mix(uB,uA,.42)*.46;
    if(i==1){ // pyramide à degrés, envahie par la végétation
      float X=p.x+uS*.10-.9; X=(fract(X/3.4+.5)-.5)*3.4; float y=p.y+.36; float ny=floor(y/.062); float w=.60-ny*.058+.012*(n(vec2(p.x*30.,ny))-.5); float pyr=step(0.,y)*step(abs(X),w)*step(ny,7.5); float so2=step(7.5*.062,y)*step(y,.60+.02*n(vec2(p.x*40.,2.)))*step(abs(X),.115); float m=max(pyr,so2);
      if(m>0.){ float fy=fract(y/.062); float esc=step(abs(X),.085)*step(ny,7.5); vec3 pi=mix(uC*1.5,vec3(.42,.40,.30),.5)*(.45+.45*fbm(vec2(p.x*18.,p.y*22.)))*(esc>.5?.65+.6*step(.5,fract(y*64.)):mix(1.35,.55,smoothstep(.95,.1,fy))); pi*=.75+.5*step(0.,X*sign(uSo.x-p.x)); pi=mix(pi,uB*.35,smoothstep(.5,.68,fbm(p*9.+3.))); c=mix(c,mix(pi,brume,.42),m); }
      float po=step(abs(X),.035)*step(7.5*.062,y)*step(y,.565); c=mix(c,mix(uC,vec3(1.,.55,.18),.55*exp(-abs(X)*30.)*(.6+.4*n(vec2(uT*4.,1.)))),po*.9); }
    float x=p.x*e+uS*par*e+fi*7.7; float pas=.62; float id=floor(x/pas); vec4 h=h4(vec2(id,fi*5.+40.)); float fx=(fract(x/pas)-.5-(h.x-.5)*.45)*pas; fx+=.045*sin(p.y*5.+h.y*9.)+.02*(n(vec2(p.y*9.,id))-.5);
    float la=(.045+.055*h.z)*(1.+1.5*exp(-(p.y+.5)*7.)+.5*exp((p.y-.5)*8.)); float u=fx/la; float m=smoothstep(1.,.95,abs(u))*step(.25,h.w);
    if(m>0.){ float ec=fbm(vec2(x*34.+p.y*2.,p.y*5.+id)); float lu=smoothstep(.1,.95,u*sign(uSo.x-p.x)); vec3 t=mix(uC*.9,vec3(.20,.15,.09),.45)*(.35+.9*ec)+so*lu*lu*.42*(.4+ec); t=mix(t,uB*.30*(.6+ec),smoothstep(.48,.62,fbm3(vec2(x*9.,p.y*4.)))*.8); c=mix(c,mix(t,brume,br*.85),m); }
    // lianes
    float lx=x*3.1; float li2=floor(lx); vec4 g=h4(vec2(li2,fi*3.+70.)); float bout=-.10+.5*g.x; float lf=(fract(lx)-.5+(g.y-.5)*.5+.10*sin(p.y*7.+g.z*9.+uT*.5))/3.1; float feu=.0035+.012*pow(abs(sin(p.y*46.+g.w*9.)),4.); if(g.w>.35) c=mix(c,mix(uC*.8+uB*.10,brume,br*.85),smoothstep(feu,feu*.6,abs(lf))*step(bout,p.y));
    // feuillage du haut et fougères du bas
    float ha=.34-.02*fi+.16*fbm(vec2(x*2.6,fi+3.))-.05*abs(sin(x*31.+2.*fbm3(vec2(x*6.,1.)))); float ba=-.50+.02*fi+.13*fbm(vec2(x*3.2,fi+9.))+.05*abs(sin(x*24.+3.*fbm3(vec2(x*5.,4.)))); float f=max(smoothstep(0.,.008,p.y-ha),smoothstep(0.,.008,ba-p.y)); vec3 fe=mix(uC*.85+uB*.16*fbm(vec2(x*16.,p.y*16.)),so*.30,pow(n(vec2(x*22.,p.y*22.)),5.)); c=mix(c,mix(fe,brume,br*.8),f); }
  float ra=pow(n(vec2(an*8.+uS*.05,uT*.10)),2.)*(.5+.5*n(vec2(an*21.,uT*.2+5.))); c+=so*ra*.42*smoothstep(1.5,.05,r)*smoothstep(-.6,.5,p.y);
  c=mix(c,mix(uB,uA,.5)*.55,smoothstep(.0,-.5,p.y)*(.12+.45*fbm(vec2(p.x*1.6+uS*.25+uT*.04,p.y*5.))));
  for(int i=0;i<2;i++){ float fi=float(i); vec2 g=(p+vec2(uS*(.3+.2*fi)+.03*sin(uT*.6),.03*sin(uT*.5+p.x*4.)))*(7.+4.*fi); vec4 h=h4(floor(g)+fi*30.); if(h.x<.16){ vec2 d=fract(g)-.5-(h.yz-.5)*.5; c+=vec3(.95,1.,.45)*.0022/(dot(d,d)+.0016)*pow(.5+.5*sin(uT*(1.+h.w*2.)+h.y*30.),3.)*smoothstep(.45,.1,length(d)); } }
  return c;
}`,
antre:`
vec3 ecaille(vec2 g,out float ht){ vec2 a=vec2(g.x+g.y,g.x-g.y); vec2 f=fract(a); ht=min(f.x,f.y); return vec3(f-.5,h4(floor(a)).x); }
vec3 scene(vec2 p){
  vec2 q=p-uSo; float r=length(q); vec3 c=mix(uC*.55,uB*.42,smoothstep(.9,.0,r)); c+=mix(uA,uB,.35)*(.016/(r*r+.06)); c*=.55+.75*fbm(p*2.3+vec2(uS*.06,0.));
  // anneaux d'un serpent colossal qui glissent dans la pénombre
  for(int i=0;i<3;i++){ float fi=float(i); float x=p.x*(1.5-.3*fi)+uS*(.05+.06*fi)+fi*2.3; float ph=x*(2.2+.4*fi)+fi*2.; float cy=-.18+.16*fi+.20*sin(ph)+.05*sin(ph*2.3+1.); float dy=.20*(2.2+.4*fi)*cos(ph)*(1.5-.3*fi)+.115*cos(ph*2.3+1.); float R=.105+.018*fi; float v=(p.y-cy)/sqrt(1.+dy*dy)/R;
    c*=1.-.55*smoothstep(1.7,.9,abs(v-.25))*smoothstep(.9,1.,abs(v)); if(abs(v)<1.){ float th=asin(v); float s=ph*1.5+uT*(.35+.1*fi); float ht; vec3 e=ecaille(vec2(s*3.2,th*4.2),ht); float bl=smoothstep(.1,-.1,abs(fract(s*.42)-.5)*2.+abs(th-.2)*.8-.75); vec3 pe=mix(mix(uC*1.6,uB*.40,.4),mix(uA,uB,.35)*.42,bl)*(.65+.5*e.z); pe*=.35+1.15*smoothstep(0.,.22,ht); vec3 N=normalize(vec3(-dy*v*.5+e.x*.5,v+e.y*.35,sqrt(1.-v*v)+.15)); vec3 L=normalize(vec3(uSo-p,.28)); float di=max(dot(N,L),0.); vec3 k=pe*(.10+1.35*di)+uA*pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),22.)*.30+uB*pow(1.-sqrt(1.-v*v),3.)*.28; c=mix(c,mix(k,c,.50-.22*fi),smoothstep(1.,.97,abs(v))); } }
  // cage thoracique géante
  for(int i=0;i<2;i++){ float fi=float(i); float x=p.x*(1.25-.3*fi)+uS*(.16+.12*fi)+fi*1.7; float pas=.34; float id=floor(x/pas); vec4 h=h4(vec2(id,fi+90.)); float y=p.y+.5; float cou=.16*sin(clamp(y*1.25,0.,1.)*3.1); float fx=(fract(x/pas)-.5)*pas+cou-.07; float hm=.62+.22*h.x-.15*fi; float la=.020*(1.-.75*clamp(y/hm,0.,1.))+.006; float m=smoothstep(la,la*.85,abs(fx))*step(y,hm)*step(.22,h.y); float u=fx/la; vec3 os=mix(vec3(.80,.72,.55),uA,.25)*(.16+.50*smoothstep(-.6,.9,u*sign(uSo.x-p.x)))*(.65+.5*fbm(vec2(x*50.,y*8.))); c=mix(c,mix(os,uB*.30,.45-.25*fi),m); }
  // stalactites et stalagmites
  for(int i=0;i<2;i++){ float fi=float(i); float x=p.x*(1.4-.35*fi)+uS*(.14+.22*fi)+fi*5.; float a=n(vec2(x*7.,fi+60.)), b=n(vec2(x*6.,fi+64.)); float H=.44-.25*pow(a,3.)-.05*fbm3(vec2(x*3.,1.)), B=-.44+.22*pow(b,3.)+.05*fbm3(vec2(x*4.,2.)); float d=max(p.y-H,B-p.y); float m=smoothstep(0.,.005,d); vec3 ro=mix(uC*.9,uB*.22,.35)*(.4+.9*fbm(vec2(x*14.,p.y*7.)))+mix(uA,uB,.4)*exp(-max(d,0.)*55.)*.28; c=mix(c,mix(ro,uB*.25,.3-.3*fi),m); }
  // lac de venin et nids d'œufs lumineux
  float y=p.y+.36; if(y<0.){ float pr=.05/(-y+.05); float o=fbm(vec2(p.x*9.*pr+uS*1.3*pr,pr*14.+uT*.35)); c=mix(c,uA*.30+uB*.25*o+uA*pow(o,4.)*1.3+c*.4,.72*smoothstep(0.,-.02,y)); }
  { float x=p.x+uS*.38; float gx=x/.115; float id=floor(gx); vec4 h=h4(vec2(id,77.)); if(h4(vec2(floor(x/.69),78.)).x>.5){ vec2 d=vec2((fract(gx)-.5-(h.x-.5)*.3)*.115,p.y+.425-.012*h.y); float R=.034+.012*h.z; float e=length(d*vec2(1.25,.86))/R; float pu=.6+.4*sin(uT*1.7+h.w*20.); if(e<1.){ float ve=1.-abs(2.*fbm(d*26.+h.xy*30.)-1.); c=mix(mix(uB,vec3(.75,.68,.5),.5)*.42,uA*1.0,exp(-e*e*3.2)*pu)*(.65+.35*sqrt(1.-e*e))+uA*smoothstep(.88,1.,ve)*.45*pu; vec2 sp=d/R-vec2(-.3,.45); c+=vec3(1.)*exp(-dot(sp,sp)*22.)*.35; } else c+=uA*exp(-(e-1.)*3.)*.10*pu; } }
  return c;
}`,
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
  vec2 lv=normalize(uSo-p)*.005; for(int i=0;i<2;i++){ float fi=float(i), pa=.10+.07*fi, es=.17+.09*fi; vec2 pp=p+vec2(fi*.4,.05-.05*fi); float t1=temple(pp,pa,es,5.+fi); if(t1>0.){ float x=pp.x+uS*pa; float can=.5+.5*cos(fract(x/es)*es*(700.-250.*fi)); vec3 pi=uC*(.34-.08*fi)+uB*(.09-.05*fi); pi*=.65+.55*fbm3(vec2(x*16.,pp.y*9.)); pi*=.72+.28*can; float ri=1.-min(temple(pp+lv,pa,es,5.+fi),temple(pp+lv*2.2,pa,es,5.+fi)); pi+=uA*ri*.85*exp(-length(p-uSo)*1.6); c=mix(c,pi,t1); } }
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
chronos:`
// Chronos d'après les statues et tableaux : vieillard ailé et musclé, longue barbe, étoffe drapée, faux dans une main, sablier dans l'autre, roue du zodiaque derrière lui
float trait(float d,float w){ return w/(abs(d)+w)*smoothstep(w*14.,0.,abs(d)); }
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float el(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/length(p/(r*r)); }
float cap(vec3 p,vec3 a,vec3 b,float r,float r2){ vec3 q=p-a,l=b-a; float h=clamp(dot(q,l)/dot(l,l),0.,1.); return length(q-l*h)-mix(r,r2,h); }
float bte(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float sg(vec2 p,vec2 a,vec2 b){ p-=a; b-=a; return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.)); }
float dr(vec2 p,float r){ return p.y>0.?abs(length(p)-r):length(vec2(abs(p.x)-r,p.y)); }
// les douze signes du zodiaque
float signe(vec2 p,int i){ vec2 m=vec2(abs(p.x),p.y);
  if(i==0) return min(dr(m-vec2(.2,.2),.2),sg(p,vec2(0.,.2),vec2(0.,-.45)));
  if(i==1) return min(abs(length(p+vec2(0.,.15))-.25),dr(vec2(p.x,.40-p.y),.29));
  if(i==2) return min(sg(m,vec2(.15,-.36),vec2(.15,.36)),min(sg(m,vec2(0.,.36),vec2(.35,.43)),sg(m,vec2(0.,-.36),vec2(.35,-.43))));
  if(i==3){ vec2 q=p.y>0.?p:-p; return min(abs(length(q-vec2(-.22,.14))-.11),sg(q,vec2(-.27,.25),vec2(.36,.22))); }
  if(i==4) return min(min(abs(length(p-vec2(-.22,-.12))-.13),dr(p-vec2(.04,.18),.22)),min(sg(p,vec2(.26,.18),vec2(.14,-.3)),min(sg(p,vec2(-.18,.18),vec2(-.13,-.03)),sg(p,vec2(.14,-.3),vec2(.34,-.36)))));
  if(i==5||i==7){ float d=min(sg(p,vec2(-.35,.3),vec2(-.35,-.3)),min(sg(p,vec2(-.1,.2),vec2(-.1,-.3)),sg(p,vec2(.15,.2),vec2(.15,-.34)))); d=min(d,min(dr(p-vec2(-.225,.2),.125),dr(p-vec2(.025,.2),.125))); return i==5?min(d,min(abs(length(p-vec2(.25,-.02))-.12),sg(p,vec2(.33,-.12),vec2(.05,-.44)))):min(d,min(sg(p,vec2(.15,-.34),vec2(.44,-.26)),min(sg(p,vec2(.44,-.26),vec2(.33,-.18)),sg(p,vec2(.44,-.26),vec2(.36,-.38))))); }
  if(i==6) return min(sg(p,vec2(-.4,-.3),vec2(.4,-.3)),min(dr(p-vec2(0.,.02),.22),sg(m,vec2(.2,-.06),vec2(.4,-.06))));
  if(i==8) return min(min(sg(p,vec2(-.36,-.36),vec2(.36,.36)),sg(p,vec2(-.28,.02),vec2(.02,-.28))),min(sg(p,vec2(.36,.36),vec2(.06,.36)),sg(p,vec2(.36,.36),vec2(.36,.06))));
  if(i==9) return min(min(sg(p,vec2(-.4,.3),vec2(-.22,-.25)),sg(p,vec2(-.22,-.25),vec2(-.02,.3))),min(sg(p,vec2(-.02,.3),vec2(.04,-.38)),abs(length(p-vec2(.2,-.16))-.15)));
  if(i==10){ float t=abs(fract(p.x*3.6)-.5)*.34-.08; return max(min(abs(p.y-.15-t),abs(p.y+.15-t))*.8,abs(p.x)-.42); }
  return min(max(abs(length(m-vec2(.62,0.))-.45),abs(p.y)-.4),sg(p,vec2(-.32,0.),vec2(.32,0.)));
}
const vec3 OE=vec3(.086,.040,-.196);                 // centre de l'œil (l'autre est son miroir)
const vec3 COU=vec3(0.,-.30,.03);                    // la tête pivote sur la nuque
const vec3 MF=vec3(-1.03,-.46,-.20), MS=vec3(.99,-.57,-.37);   // main de la faux, main du sablier
mat2 TA,TB;
const float KT=.80;                                  // tête : un corps adulte fait plus de sept têtes
vec3 tete(vec3 q){ q=(q-COU)/KT; q.xz=TA*q.xz; q.yz=TB*q.yz; return q+COU; }
float peau(vec3 q){
  vec3 s=vec3(sqrt(q.x*q.x+.0002),q.yz);
  float d=el(q-vec3(0.,.135,.03),vec3(.205,.225,.250));                          // crâne
  d=sm(d,el(q-vec3(0.,-.075,-.055),vec3(.158,.225,.180)),.10);                  // visage
  d=sm(d,el(s-vec3(.118,-.030,-.150),vec3(.054,.036,.052)),.050);               // pommettes
  d=-sm(-d,el(s-vec3(.150,-.135,-.150),vec3(.045,.075,.060)),.07);             // joues creusées
  d=-sm(-d,el(s-vec3(.088,.040,-.262),vec3(.056,.036,.052)),.045);             // orbites
  d=sm(d,cap(s,vec3(.022,.070,-.238),vec3(.090,.101,-.230),.021,.023),.028);    // arcades
  d=sm(d,cap(s,vec3(.090,.101,-.230),vec3(.162,.080,-.165),.023,.014),.030);
  d=sm(d,cap(q,vec3(0.,.080,-.230),vec3(0.,-.050,-.296),.020,.025),.030);       // arête et bout du nez
  d=sm(d,length(s-vec3(.025,-.058,-.252))-.017,.018);                           // ailes du nez
  d=-sm(-d,length(s-vec3(.012,-.077,-.268))-.0065,.008);
  d=sm(d,cap(s,vec3(.0,-.128,-.236),vec3(.045,-.138,-.214),.012,.006),.016);    // lèvre
  // paupières lourdes autour du globe
  { vec3 g=s-OE; float g0=length(g)-.0455; float h=g.y+.10*(g.x-.0); float fente=max(h-.0095+g.x*g.x*5.-.22*g.x,-(h+.0150-g.x*g.x*6.)); d=sm(d,max(g0,-fente+.0),.014); d=max(d,-max(g0-.004,fente)); }
  // rides : front, pattes d'oie, sillon du nez, cernes
  float r=0.; r+=.0030*sin(q.y*118.+3.*sin(q.x*13.)+2.*n(q.xy*18.))*smoothstep(.12,.16,q.y)*smoothstep(.29,.22,q.y);
  r+=.0032*exp(-pow((s.x-.013-.2*(q.y-.10))*170.,2.))*smoothstep(.06,.08,q.y)*smoothstep(.15,.12,q.y)*-1.;
  { vec2 g=s.xy-vec2(.128,.040); float a=atan(g.y,g.x); r-=.0026*pow(.5+.5*cos(a*15.),6.)*smoothstep(.012,.022,length(g))*smoothstep(.062,.03,length(g))*step(0.,g.x); }
  r-=.0050*exp(-pow((s.x-.040-.42*(-.058-q.y))*105.,2.))*smoothstep(-.045,-.065,q.y)*smoothstep(-.19,-.12,q.y);
  r-=.0024*exp(-pow((length((s.xy-OE.xy)*vec2(.8,1.25))-.052)*230.,2.))*step(q.y,.03);
  d=sm(d,cap(q,vec3(0.,-.16,.05),vec3(0.,-.52,.05),.132,.170),.07);
  return d-r;
}
// mèches épaisses qui se séparent et ondulent, comme sculptées
float boucle(float x,float y,float g){ float w=x+.55*sin(y*13.+g)+.35*sin(y*27.+x*1.3); return .70*abs(sin(w))+.30*abs(sin(w*2.7+y*21.))-.55; }
float poil(vec3 q){
  vec3 s=vec3(sqrt(q.x*q.x+.0002),q.yz); float cot=q.x<0.?2.:0.;
  float o=.035*sin(q.y*4.5+uT*.6)*smoothstep(-.25,-.9,q.y), y=-q.y; vec3 v=vec3((q.x-o)*.80,q.yz);
  float larg=mix(.135,.05,smoothstep(.25,.85,y));
  float d=sm(cap(v,vec3(0.,-.225,-.120),vec3(0.,-.50,-.245),.108,.098),cap(v,vec3(0.,-.50,-.245),vec3(0.,-.90,-.345),.098,.012),.05);  // longue barbe
  d=sm(d,cap(s,vec3(.150,.00,-.060),vec3(.118,-.22,-.125),.022,.056),.06);
  d=sm(d,el(q-vec3(0.,-.185,-.195),vec3(.070,.040,.045)),.04);
  d-=.021*boucle((q.x-o)/larg*4.6,q.y,0.)*smoothstep(.02,-.16,q.y);
  float mo=sm(cap(s,vec3(.006,-.104,-.268),vec3(.090,-.160,-.235),.022,.020),cap(s,vec3(.090,-.160,-.235),vec3(.135,-.300,-.225),.019,.004),.02);
  d=min(d,mo-.007*boucle(s.x*30.+q.y*46.,s.x*2.,1.));                                              // moustache tombante
  d=min(d,cap(s,vec3(.028,.076,-.268),vec3(.150,.118,-.202),.0165,.007)-.006*abs(sin(s.x*150.-q.y*120.))+.002);   // sourcils broussailleux
  // chevelure rejetée en arrière, longue sur les épaules, soulevée par le vent
  float c=el(q-vec3(0.,.140,.085),vec3(.248,.262,.275)); float front=-(q.z+.075-.55*(q.y-.20)*step(.20,q.y)+.9*max(.05-q.y,0.)-.45*s.x); c=-sm(-c,-front,.04);
  float ve=.03*sin(uT*.7+q.y*5.+cot);
  float l=sm(cap(s,vec3(.205,.12,.04),vec3(.255,-.14,.02),.060,.078),cap(s,vec3(.255,-.14,.02),vec3(.330+ve,-.56,-.10),.078,.022),.05); c=sm(c,l,.07);
  c-=.022*boucle((s.x*.55+q.z*.8)*31.+q.y*4.*smoothstep(.1,.3,q.y),q.y*.8,cot);
  return min(d,c);
}
float torse(vec3 q){
  vec3 s=vec3(sqrt(q.x*q.x+.0004),q.yz); float re=.008*sin(uT*1.1);
  float d=el(q-vec3(0.,-.80,.07),vec3(.405,.47,.235+re));                                           // cage thoracique
  d=sm(d,el(q-vec3(0.,-1.30,.07),vec3(.315,.42,.200)),.16);                                         // taille
  d=sm(d,cap(s,vec3(.05,-.34,.10),vec3(.46,-.475,.07),.105,.090),.13);                              // trapèzes
  d=sm(d,el(s-vec3(.365,-.86,.08),vec3(.130,.33,.165)),.09);                                        // dorsaux
  d=sm(d,el(s-vec3(.255,-1.22,.06),vec3(.120,.24,.170)),.08);                                       // obliques
  d=sm(d,el(q-vec3(0.,-1.12,-.050),vec3(.185,.46,.135)),.07);                                       // muscle droit du ventre
  { vec3 g=s-vec3(.215,-.665,-.095-re); g.xy=rot(.28)*g.xy; d=sm(d,el(g,vec3(.245,.150,.098)),.055); }   // pectoraux
  d=sm(d,cap(s,vec3(.04,-.480,-.105),vec3(.44,-.425,-.020),.012,.016),.055);                        // clavicules
  float bx=smoothstep(.20,.10,s.x), y=q.y+.012*cos(s.x*22.);
  float si=exp(-pow((y+.975)*42.,2.))+exp(-pow((y+1.105)*42.,2.))+.8*exp(-pow((y+1.235)*42.,2.));
  d+=.0085*si*bx+.0075*exp(-pow(s.x*46.,2.))*smoothstep(-.56,-.66,q.y);                              // sillons du ventre, légers
  d+=.0050*exp(-pow((s.x-.185-.05*(q.y+1.1))*38.,2.))*smoothstep(-.84,-.94,q.y);
  { float k=(-q.y-.86-.30*(s.x-.3))/.080; d+=.0040*pow(.5+.5*cos(k*TAU),3.)*smoothstep(.22,.28,s.x)*smoothstep(.43,.36,s.x)*smoothstep(0.,.4,k)*smoothstep(3.2,2.6,k); }   // côtes sous la peau
  return d;
}
float bras(vec3 q){ // bras long d'une tête et demie, avant-bras un peu plus court
  bool g=q.x<0.; float c=g?-1.:1.; vec3 q1=vec3(q.x*c,q.yz);
  vec3 S=vec3(.555,-.545,.055), E=g?vec3(.875,-1.045,.010):vec3(.850,-1.060,.000), P=g?vec3(1.015,-.555,-.150):vec3(.965,-.690,-.315);
  vec3 ax=normalize(E-S), av=normalize(P-E);
  float d=el(q1-vec3(.545,-.535,.045),vec3(.158,.185,.160));                                        // deltoïde
  d=sm(d,cap(q1,mix(S,E,.10),mix(S,E,.48),.128,.062),.07);
  d=sm(d,cap(q1,S,E,.092,.070),.06);
  d=sm(d,cap(q1,mix(S,E,.38)+vec3(-.015,.018,-.050),mix(S,E,.74)+vec3(-.010,.014,-.036),.072,.050),.045);   // biceps
  d=sm(d,cap(q1,mix(S,E,.30)+vec3(.030,-.010,.050),mix(S,E,.78)+vec3(.016,-.012,.030),.074,.050),.05);     // triceps
  d=sm(d,length(q1-E-vec3(.0,-.012,.012))-.066,.05);                                                // coude
  d=sm(d,cap(q1,E+av*.05,E+av*.22,.074,.082),.06); d=sm(d,cap(q1,E+av*.22,P,.080,.047),.06);        // avant-bras
  d=sm(d,cap(q1,mix(S,E,.86)+vec3(.030,.0,-.02),E+av*.24+vec3(.026,.0,-.012),.034,.046),.05);        // long supinateur
  d=sm(d,cap(q1,P,P+av*.07,.046,.050),.03);
  float ve=abs(fbm3(vec2(q.x*5.+c,q.y*4.+q.z*3.))-.5); d-=.0016*smoothstep(.030,.0,ve)*smoothstep(-.80,-.95,q.y+.6*max(abs(q.x)-.9,0.));
  return d;
}
float main_(vec3 q){ // poings fermés : quatre doigts, pouce, dos de la main
  bool g=q.x<0.; vec3 m=(q-(g?MF:MS))/1.12; if(!g) m.y+=.015;
  float d=el(m-vec3(g?-.02:.02,-.01,.030),vec3(.058,.076,.046));
  float i=clamp(floor((m.y+.075)/.037),0.,3.); float y=-.0565+i*.037; float r=.0205-.0025*abs(i-1.8);
  float s=g?1.:-1.; vec3 f=vec3(m.x*s,m.y-y,m.z);
  float e=min(cap(f,vec3(-.055,0.,.010),vec3(-.045,0.,-.046),r,r),min(cap(f,vec3(-.045,0.,-.046),vec3(.018,0.,-.054),r,r*.95),cap(f,vec3(.018,0.,-.054),vec3(.040,0.,-.018),r*.95,r*.8)));
  d=sm(d,e,.012); d=sm(d,cap(vec3(m.x*s,m.yz),vec3(-.01,.055,.02),vec3(.040,.074,-.040),.024,.017),.02);
  return d*1.12;
}
// la faux : manche noueux et lame forgée
vec3 fx(vec3 q){ q-=MF; q.xy=rot(-.10)*q.xy; return q; }
float manche(vec3 q){ vec3 f=fx(q); float x=.018*sin(f.y*3.1); return max(length(f.xz-vec2(x,0.))-.0195-.004*n(vec2(f.y*22.,3.))-.006*exp(-pow(fract(f.y*2.3)-.5,2.)*90.),abs(f.y+.13)-.83); }
float lame(vec3 q){ vec3 f=fx(q)-vec3(.0,.64,0.); f.x=-f.x; float r1=length(f.xy-vec2(.42,-.42))-.62, r2=length(f.xy-vec2(.47,-.53))-.62; float d=max(max(r1,-r2),-(f.x+.03)); return max(d,abs(f.z)-.004-.05*clamp(-r1,0.,.2))*.9; }
// le sablier : le sable du haut s'épuise avec le niveau
vec3 sab(vec3 q){ return q-MS-vec3(-.02,.07,-.045); }
float cadre(vec3 q){ vec3 h=sab(q); float r=length(h.xz), y=abs(h.y); float d=max(r-.108-.010*cos((y-.205)*150.),abs(y-.205)-.020); float a=atan(h.z,h.x); a=mod(a+TAU/8.,TAU/4.)-TAU/8.; vec2 c=r*vec2(cos(a),sin(a)); return min(d,max(length(c-vec2(.093,0.))-.0085-.004*cos(h.y*70.),y-.2)); }
float verre(vec3 q){ vec3 h=sab(q); float y=abs(h.y); return max(length(h.xz)-mix(.012,.074,smoothstep(.0,.085,y))*sqrt(max(1.-pow(max(y-.1,0.)/.17,2.),.05)),y-.19)*.7; }
// étoffe drapée : une épaule et les hanches
float drap(vec3 q,float t){
  t=sm(t,el(q-vec3(.545,-.535,.045),vec3(.160,.187,.162)),.08);
  float k=dot(q.xy-vec2(.40,-.42),vec2(.83,.557)); float pl=.016*sin(k*50.+2.2*sin(q.y*4.+q.x*3.))+.007*sin(k*113.+q.y*9.);
  float b=abs(k-.03+.02*sin(q.y*6.))-.165; float d=-sm(-(t-.036-pl),-b,.035);
  float p2=.020*sin(q.x*27.+q.y*14.+2.*sin(q.y*9.))+.008*sin(q.x*61.-q.y*20.); return min(d,-sm(-(t-.055-p2),-(q.y+1.10+.10*sin(q.x*4.)),.04));
}
vec4 parts(vec3 q){ // peau, poil, étoffe, objets ; chaque partie n'est calculée que de près
  vec3 h=tete(q); vec4 d=vec4(9.);
  float bt=bte(h-vec3(0.,-.17,0.),vec3(.26,.66,.33)); d.x=(bt>.10?bt+.02:peau(h))*KT;
  float bp=bte(h-vec3(0.,-.26,-.0),vec3(.40,.70,.40)); d.y=(bp>.10?bp+.02:poil(h))*KT;
  float bc=bte(q-vec3(0.,-.95,.05),vec3(.60,.72,.30)); if(bc>.12){ d.x=min(d.x,bc); } else { float t=torse(q); d.x=sm(d.x,t,.09); d.z=drap(q,t); }
  float bb=bte(vec3(abs(q.x),q.yz)-vec3(.77,-.73,-.10),vec3(.40,.47,.34)); if(bb>.08) d.x=min(d.x,bb+.01); else { d.x=sm(d.x,bras(q),.075); d.x=sm(d.x,main_(q),.025); }
  if(q.x<.55) d.w=min(manche(q),lame(q)); else { float bs=length(sab(q))-.27; d.w=bs>.06?bs:min(cadre(q),verre(q)); }
  d.w=min(d.w,(length(vec3(abs(h.x),h.yz)-OE)-.041)*KT); return d;
}
// une aile : rémiges puis deux rangs de couvertures, chaque plume a sa hampe, ses barbes et son ombre
vec3 ailes(vec2 b,vec3 col,vec3 cl,vec3 cr){
  float bat=.07*sin(uT*.9)+.05*uBeat; vec2 m=vec2(abs(b.x),b.y); if(m.x<.12||m.x>2.35) return col;
  vec2 A=vec2(.24,-.42), C=vec2(.52,.12+bat*.6), D=vec2(1.02,.44+bat); float lumiere=b.x<0.?1.15:.80;
  for(int r=0;r<3;r++){ int nb=r==0?19:r==1?15:13; for(int i=0;i<19;i++){ if(i>=nb) break; float k=float(i)/float(nb-1);
      vec2 o=k<.5?mix(A,C,k*2.):mix(C,D,k*2.-1.); float an=mix(3.02,1.22-bat*1.4,smoothstep(.12,1.,k)); an+=.035*sin(float(i)*5.3+uT*.8);
      float L=(r==0?mix(.72,1.26,smoothstep(.1,.9,k)):r==1?mix(.42,.62,k):mix(.24,.34,k)), w=r==0?.092:r==1?.078:.062; vec2 u=vec2(sin(an),cos(an)); vec2 q=m-o; float x=dot(q,u)/L; if(x<-.05||x>1.08) continue;
      float y=dot(q,vec2(u.y,-u.x))+.10*L*x*x; float pr=w*smoothstep(-.12,.30,x)*sqrt(max(1.-pow(max(x-.55,0.)/.47,2.),0.)); float d=abs(y)-pr;
      col*=1.-.50*exp(-max(d,0.)*30.)*step(0.,d)*step(x,1.02); if(d>0.) continue; float v=y/max(pr,.001);
      float barb=.5+.5*sin((x*L*150.-abs(v)*7.)+3.*n(vec2(x*9.+float(i),v*2.))); float fente=smoothstep(.06,.0,abs(n(vec2(x*13.-abs(v)*1.6,float(i)+7.*float(r)))-.5))*smoothstep(.35,1.,abs(v));
      vec3 al=mix(vec3(.60,.575,.54),vec3(.27,.25,.245),smoothstep(.35,1.05,x)*(r==0?.95:.55)); al=mix(al,uB*.55+.08,.22); float bomb=.62+.42*sqrt(max(1.-v*v*.9,0.))-.30*v*(b.x<0.?1.:-1.)*.6;
      vec3 k3=al*(cl*.42*bomb*lumiere+.10)*(.80+.28*barb)*(1.-.5*fente); k3+=al*cl*.35*smoothstep(.10,.03,abs(v))*(1.-x); k3+=cr*.16*pow(abs(v),6.)*(.4+x); k3*=.55+.45*smoothstep(-.02,.35,x);
      col=mix(col,k3,smoothstep(0.,-.004,d)); } }
  float da=min(sg(m,A,C)-.055,sg(m,C,D)-.050+.022*smoothstep(C.x,D.x,m.x)); if(da<0.){ vec2 z=vec2(m.x*15.+m.y*9.,m.y*21.-m.x*10.); z.x+=.5*mod(floor(z.y),2.); vec2 zf=fract(z)-vec2(.5,1.); float e=smoothstep(1.05,.25,length(zf*vec2(1.5,1.)))*(.8+.3*n(z*5.)); col=mix(col,vec3(.60,.57,.53)*(cl*.40*lumiere*(.35+.80*e)*(.5+.5*smoothstep(0.,-.05,da))+.06),smoothstep(0.,-.006,da)); }
  return col;
}
vec3 env(vec3 r){ return mix(uC*.6,mix(uA,vec3(1.),.35)*1.5,smoothstep(.15,.9,.5+.5*r.y+.35*sin(r.x*4.)))+vec3(1.)*pow(max(dot(r,normalize(vec3(-.6,.5,-.6))),0.),14.)*1.6; }
vec3 scene(vec2 p){
  vec2 c=uSo; float R0=length(p-c); vec3 col=mix(uC*1.1,uB*.46,smoothstep(1.15,-.05,R0));
  float f=fbm(p*2.+vec2(uS*.05,uT*.03)); col+=uB*pow(f,3.)*1.0; col+=etoiles(p+vec2(uS*.02,0.),13.,.35)*.6;
  // rayons derrière lui
  { vec2 q=p-c-vec2(0.,.12); float a=atan(q.y,q.x); col+=uA*(.022/(dot(q,q)+.05))*(.7+.4*uBeat); col+=uA*.10*pow(n(vec2(a*7.+uT*.05,2.)),2.)*exp(-length(q)*1.2); }
  // la roue du zodiaque et le cadran, aiguilles qui filent avec le joueur
  { vec2 q=p-c-vec2(0.,.10); float r=length(q), a=atan(q.x,q.y);
    for(int i=0;i<4;i++){ float fi=float(i), R=i==0?.228:i==1?.292:i==2?.62:.80; float larg=i==1?.046:i==3?.022:.010; float dd=r-R; if(abs(dd)>larg+.03) continue; float an=a+(mod(fi,2.)<.5?1.:-1.)*(uT*.03+uS*.010*(1.+fi)); float ba=smoothstep(larg,larg-.003,abs(dd)); col=mix(col,uC*.7+uA*.12,ba*.88); col+=uA*trait(abs(dd)-larg,.0014)*.9;
      if(i==1){ float ce=an/TAU*12.; int id=int(mod(floor(ce),12.)); vec2 g=vec2((fract(ce)-.5)/12.*TAU*R,dd)/.074; col+=mix(uA,vec3(1.,.95,.8),.4)*smoothstep(.075,.035,signe(g,id))*(.95+.5*uBeat); col+=uA*smoothstep(.004,.001,abs(fract(ce+.5)-.5)/12.*TAU*R)*ba*.8; }
      else { float nb=i==0?48.:60.; float tk=abs(fract(an/TAU*nb)-.5)/nb*TAU*R; col+=uA*step(abs(dd),larg*(mod(floor(an/TAU*nb),5.)<.5?.95:.45))*smoothstep(.0035,.0012,tk)*.9; } }
    for(int i=0;i<2;i++){ float fi=float(i), an=(fi<.5?uS*.045+uT*.05:uS*.54+uT*.6); vec2 h=rot(an)*q; float L=fi<.5?.60:.86; float w=(fi<.5?.020:.012)*(1.-.75*smoothstep(L*.62,L,h.y))*(1.+.8*smoothstep(.45,.62,h.y/L)*smoothstep(.8,.62,h.y/L)); float m=smoothstep(w,w-.003,abs(h.x))*step(0.,h.y)*step(h.y,L); col=mix(col,uA*.55+vec3(.10),m); } }
  // le titan
  float S=.54+.008*sin(uT*.35)+.05*uProg; vec2 b=(p-c-vec2(0.,.125))/S; float ouv=(.75+.45*uBeat)*(1.-smoothstep(.985,1.,uProg));
  vec3 cl=mix(uA,vec3(.97,.98,1.),.84)*2.6, cr=mix(uA,uB,.30)*2.7;
  float ry=.13*sin(uT*.21)+.16*clamp(c.x,-.4,.6)+.04;
  col=ailes(vec2(b.x/cos(ry)+ry*.25,b.y),col,cl,cr);
  if(b.x>-2.20 && b.x<1.35){
    float ty=.16*sin(uT*.31+1.)+.16, tx=.09+.05*sin(uT*.27); TA=rot(ty); TB=rot(tx);
    mat2 A=rot(ry); vec3 ro=vec3(b,-1.25), rd=normalize(vec3(b*.10,1.)); ro.xz=A*ro.xz; rd.xz=A*rd.xz;
    vec3 L1=normalize(vec3(-.60,.58,-.56)), L2=normalize(vec3(.85,.34,.42)); L1.xz=A*L1.xz; L2.xz=A*L2.xz;
    // une seule boucle pour tout (0 : surface, 1 : relief, 2 : creux, 3 : ombre) : « parts » n'est écrit qu'une fois dans le
    // programme, sinon la carte graphique met plus de 30 s à le préparer
    float t=.50, d=1., ao=0., om=1., u=.014; int ph=0, kk=0; vec3 q=ro, N=vec3(0.); vec4 pa=vec4(9.);
    for(int i=0;i<90;i++){
      vec3 sn=kk==0?vec3(1.,-1.,-1.):kk==1?vec3(-1.,-1.,1.):kk==2?vec3(-1.,1.,-1.):vec3(1.);
      vec4 w=parts(ph==0?ro+rd*t:q+(ph==1?sn*.0018:ph==2?N*(kk==0?.028:.10):L1*u)); float hh=min(min(w.x,w.y),min(w.z,w.w));
      if(ph==0){ d=hh; kk++; if(d<.0014||t>1.75||kk>63){ if(d>=.007) break; q=ro+rd*t; pa=w; ph=1; kk=0; } else t+=d*.78; }
      else if(ph==1){ N+=sn*hh; kk++; if(kk>3){ N=normalize(N); ph=2; kk=0; } }
      else if(ph==2){ ao+=kk==0?clamp(hh/.028,0.,1.)*.45:clamp(hh/.10,0.,1.)*.55; kk++; if(kk>1){ ph=3; kk=0; } }
      else { om=min(om,.5+7.*hh/u*.5); if(om<.02) break; u+=clamp(hh,.014,.08); kk++; if(u>.75||kk>13) break; } }
    if(d<.007){ float mi=min(min(pa.x,pa.y),min(pa.z,pa.w)); vec3 h=tete(q); vec3 s0=vec3(abs(h.x),h.yz); float doe=(length(s0-OE)-.041)*KT; float visage=smoothstep(-.17,-.10,h.y)*smoothstep(.30,.24,abs(h.x));
      om=clamp(om,0.,1.); om=om*om*(3.-2.*om);
      float dif=max(dot(N,L1),0.)*om, enr=max(dot(N,L2),0.), fr=pow(1.-max(-dot(N,rd),0.),3.); vec3 H=normalize(L1-rd); float nh=max(dot(N,H),0.);
      vec3 amb=mix(uB,vec3(.5),.40)*(.30+.20*N.y); vec3 k;
      if(mi==doe){ // l'œil : blanc veiné, iris d'horloge lumineux, pupille, reflet
        vec3 g=vec3(h.x-sign(h.x)*OE.x,h.yz-OE.yz)/.041; vec3 rg=normalize(vec3(-.30+.10*sin(uT*.5),-.06+.05*sin(uT*.37),-1.)); vec3 ax=g-rg*dot(g,rg); float ri=length(ax)+(dot(g,rg)<0.?2.:0.), an=atan(ax.y,ax.x);
        k=mix(vec3(.62,.56,.50),vec3(.55,.22,.16),smoothstep(.45,1.,ri)*.6+.25*smoothstep(.62,.7,n(g.xy*9.)))*(cl*dif*.6+amb*1.3)*(.35+.65*ao);
        float ir=smoothstep(.54,.49,ri); vec3 ci=mix(uA,vec3(1.,.96,.85),.35)*(.55+.75*pow(n(vec2(an*7.,ri*3.)),1.5))*(.40+2.8*ouv); ci*=smoothstep(.15,.20,ri)*(1.-.6*smoothstep(.42,.52,ri));
        k=mix(k,ci,ir); k+=vec3(1.)*pow(nh,240.)*2.; }
      else if(mi==pa.x){ // la peau : grain, taches, lumière qui passe dessous
        vec2 gp=vec2(q.x+q.z*.7,q.y); float gr=fbm(gp*11.), po=n(gp*120.); vec3 al=mix(vec3(.47,.385,.325),vec3(.30,.225,.190),gr)*(.88+.20*po);
        al=mix(al,mix(vec3(.45,.36,.305),vec3(.30,.215,.175),gr)*(.9+.18*po),visage); al=mix(al,vec3(.44,.225,.175),visage*(.32*exp(-length(h-vec3(0.,-.055,-.30))*24.)+.24*exp(-length(s0-vec3(.12,-.04,-.18))*20.))); al=mix(al,vec3(.15,.10,.095),visage*.75*exp(-pow((length((s0.xy-OE.xy)*vec2(.85,1.15))-.03)*42.,2.)));
        al=mix(al,al*vec3(.80,.86,.95),(1.-visage)*.30*smoothstep(.04,.0,abs(fbm3(vec2(q.x*7.+sign(q.x),q.y*5.+q.z*4.))-.5))*step(.74,abs(q.x)));
        if(visage<.5){ float te=length(vec2(abs(q.x)-.262,q.y+.735)); al=mix(al,vec3(.26,.16,.13),smoothstep(.024,.014,te)*.7); al*=1.-.25*smoothstep(.55,.75,fbm(gp*vec2(30.,60.)))*exp(-pow(q.x*4.,2.))*step(q.y,-.48); }
        float w=dot(N,L1); vec3 sss=vec3(smoothstep(-.28,.95,w),smoothstep(-.17,.96,w),smoothstep(-.12,.98,w)); k=al*(cl*mix(vec3(dif),sss*(.35+.65*om),.40)+amb*ao+cr*enr*ao*.9);
        k+=cl*(pow(nh,18.)*.085+pow(nh,60.)*.11)*om*(.6+.6*po); k+=cr*fr*.34*ao;
        k+=visage*mix(uA,vec3(1.,.9,.7),.3)*ouv*exp(-max(length(s0-OE)-.043,0.)*40.)*al*3.0; }
      else if(mi==pa.y){ // cheveux et barbe : reflets allongés le long des mèches
        float fi=n(vec2(h.x*210.+h.z*90.+7.*sin(h.y*13.),h.y*8.)), f2=n(vec2(h.x*60.+3.*sin(h.y*13.),h.y*5.)); vec3 al=mix(vec3(.36,.345,.335),vec3(.80,.775,.74),clamp(.12+.55*fi+.45*f2,0.,1.)); vec3 T=normalize(vec3(.45*cos(h.y*13.),-1.,.15)); T=normalize(T-N*dot(T,N)); float th=dot(T,H), sp=pow(max(1.-th*th,0.),50.);
        k=al*(cl*(dif*.78+.10*om)+amb*ao*1.1+cr*enr*1.1*ao)*(.22+.78*ao)+cl*sp*.15*om*(.3+fi)+cr*fr*.40*ao; }
      else if(mi==pa.z){ // étoffe épaisse, tissée, bordée d'or
        float ti=n(q.xy*vec2(210.,60.))*n(q.xy*vec2(60.,210.)); vec3 al=mix(mix(uC*1.6,uB*.45,.35)+vec3(.030,.010,.012),vec3(.34,.045,.040),.55)*(.75+1.1*ti); float kb=dot(q.xy-vec2(.40,-.42),vec2(.83,.557))-.03+.02*sin(q.y*6.); float bo=smoothstep(.016,.011,abs(abs(kb)-.135))*step(-1.10,q.y);
        k=al*(cl*dif+amb*ao*1.2+cr*enr*ao)+al*cl*pow(max(1.-abs(dot(N,rd)),0.),2.)*.22*om+cr*fr*.16*ao; k=mix(k,vec3(.72,.54,.26)*(cl*dif*.5+amb*ao+cl*pow(nh,26.)*.8),bo); }
      else { vec3 rf=reflect(rd,N); float dl=q.x<.55?lame(q):9., dv=q.x>.55?verre(q):9.;
        if(mi==dl){ float us=n(q.xy*vec2(40.,90.))*.5+n(q.xy*160.)*.3; vec3 ff=fx(q)-vec3(0.,.64,0.); ff.x=-ff.x; float r1=length(ff.xy-vec2(.42,-.42))-.62; k=vec3(.62,.66,.72)*env(rf)*(.40+.45*us)*(.5+.5*ao)+vec3(.10)*dif; k+=mix(uA,vec3(1.),.6)*smoothstep(-.022,-.004,r1)*.75; }
        else if(mi==dv){ vec3 g=sab(q); float ni=mix(.15,.012,uProg), nb=mix(-.175,-.085,uProg); float ra=length(g.xz); bool sa=g.y>0.?g.y<ni:g.y<nb+.05*(1.-abs(g.x)/.07); float gs=n(g.xy*260.);
          vec3 so=mix(uA,vec3(1.,.86,.55),.45)*(.55+.55*gs)*(.55+.45*uBeat+.6*dif); k=sa?so:(uC*.6+uB*.10+env(rf)*.10); k+=mix(uA,vec3(1.),.4)*smoothstep(.006,.002,abs(g.x))*step(g.y,.02)*step(nb,g.y)*1.2; k+=env(rf)*(.06+.55*fr)+vec3(1.)*pow(nh,90.)*1.3; }
        else if(q.x<.55){ float gb=n(vec2(q.x*160.,q.y*9.)); k=mix(vec3(.22,.13,.07),vec3(.10,.055,.03),gb)*(cl*dif+amb*ao+cr*enr*ao)*1.3+cl*pow(nh,30.)*.10*om+cr*fr*.15; }
        else k=vec3(.86,.60,.24)*(env(rf)*.55*(.4+.6*ao)+cl*dif*.35+amb*ao*.5); }
      col=mix(col,k,smoothstep(.007,.002,d)); }
    // halo du sablier et des yeux
    { vec3 w=MS+vec3(-.02,.07,-.045); w.xz=w.xz*A; col+=uA*.16*exp(-length(b-w.xy)*7.)*(.6+.6*uBeat); }
    for(int i=0;i<2;i++){ vec3 w=vec3(i==0?-OE.x:OE.x,OE.y,OE.z-.041)-COU; w.yz=w.yz*TB; w.xz=w.xz*TA; w=w*KT+COU; w.xz=w.xz*A; vec2 g=b-w.xy; col+=uA*(.10*exp(-length(g*vec2(.45,1.8))*15.)+.42*exp(-length(g)*38.))*ouv; } }
  // le sable du temps tombe
  for(int i=0;i<3;i++){ float fi=float(i); vec2 g=vec2(p.x+uS*(.05+.05*fi)+fi*.37,p.y+uT*(.35+.2*fi))*vec2(34.-7.*fi,9.-2.*fi); vec4 h=h4(floor(g)+fi*31.); vec2 q=fract(g)-.5; col+=uA*step(h.x,.16)*smoothstep(.13,.0,abs(q.x-(h.y-.5)*.6))*smoothstep(.5,.1,abs(q.y))*.30*(.4+h.z); }
  // engrenages au premier plan
  for(int i=0;i<3;i++){ float fi=float(i); float x=mod(fi*1.25+.3-uS*.13,3.75)-1.875; vec2 g=p-vec2(x,mod(fi,2.)<.5?-.47:.54); float r=length(g), a=atan(g.y,g.x)+(uT*.2+uS*.12)*(mod(fi,2.)<.5?1.:-1.); float R=.15+.04*fi; float de=R+.018*smoothstep(-.25,.25,cos(a*(18.+fi*4.))); float m=smoothstep(de,de-.003,r); float bras=step(r,R*.74)*step(R*.26,r)*step(.16,abs(fract(a/TAU*6.)-.5)); m*=1.-bras; col=mix(col,uC*.42,m); col+=uA*m*exp(-max(de-r,0.)*130.)*.55; }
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
  col+=mix(uB,uA,bras)*pow(bras,3.6)*3.4*exp(-r*1.2)*puis; col+=uA*pow(fin,4.)*3.6*exp(-r*1.5)*puis; float fil=pow(1.-abs(2.*fbm(d*5.5+vec2(-r*2.2+uT*.16,7.))-1.),9.); col=col*.72+mix(uB,vec3(1.,.92,.75),.45)*fil*1.5*exp(-r*1.1)*puis;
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
}`,
prisme:`
float tri3(vec2 p,float R){ p.y-=R*.12; const float k=1.7320508; p.x=abs(p.x)-R; p.y=p.y+R/k; if(p.x+k*p.y>0.) p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.; p.x-=clamp(p.x,-2.*R,0.); return -length(p)*sign(p.y); }
vec3 spectre(float t){ vec3 k=clamp(abs(mod(t*.80*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); k=k*k*(3.-2.*k); return k*mix(1.,.75,smoothstep(.75,1.,t))+.04; }
vec3 scene(vec2 p){
  vec2 q=p-uSo; float r=length(q); vec3 col=mix(uC*.95,uB*.20,smoothstep(1.3,0.,r)); float f=fbm(p*1.6+vec2(uS*.05,uT*.02)); col+=uB*pow(f,3.)*.55; col+=etoiles(p+vec2(uS*.02,0.),15.,.35)*.7;
  // colonnes de cristal au loin
  for(int i=0;i<3;i++){ float fi=float(i), pa=.05+.06*fi, la=.20+.10*fi; float x=p.x+uS*pa+fi*3.7; float id=floor(x/la); vec4 h=h4(vec2(id,fi*9.+70.)); float lx=(fract(x/la)-.5)*la; float w=la*(.16+.22*h.x); float top=-.42+.42*h.y-fi*.06; float sl=(h.z-.5)*.5; lx+=sl*(p.y+.5); float u=lx/w; float m=step(abs(u),1.)*smoothstep(0.,.004,top-abs(u)*w*1.6-p.y); float fa=u<-.35?.35:u<.30?1.:.18; col=mix(col,mix(uC*.5,mix(uB,uA,h.w),.16+.30*fa)*(.5+.6*smoothstep(-.5,top,p.y)),m*(.65+.15*fi)); col+=uA*m*exp(-abs(u+.35)*w*260.)*.35; }
  // faisceau blanc, prisme, éventail de couleurs
  float R=.135; vec2 e=rot(.10*sin(uT*.25))*q; float d=tri3(e,R);
  float yb=q.y-.05-(q.x+.06)*-.16; if(q.x<-.02) col+=vec3(.95,.97,1.)*(.0028/(abs(yb)+.0028)+.25*exp(-abs(yb)*38.))*(.75+.25*n(vec2(q.x*8.-uT*2.,1.)))*smoothstep(-1.5,-.05,q.x);
  vec2 s=q-vec2(.045,.02); float an=atan(s.y,s.x); float t=(an+.46)/.62; if(s.x>0.&&t>0.&&t<1.){ float l=length(s); vec3 sp=spectre(1.-t)*1.15; col+=sp*smoothstep(0.,.10,t)*smoothstep(1.,.90,t)*(.62/(1.+l*.9))*(.70+.45*n(vec2(t*46.,l*2.-uT*.7)))*smoothstep(.03,.12,l); }
  float m=smoothstep(.002,-.002,d); vec3 v=col*.55+mix(uB,uA,.6)*.10; float fa=sin(e.x*38.+e.y*19.)*sin(e.y*31.-e.x*12.+uT*.4); v+=spectre(fract(e.x*2.4+e.y*1.7+uT*.04))*.20*(.5+.5*fa); col=mix(col,v,m); col+=vec3(.9,.95,1.)*(.0016/(abs(d)+.0016))*smoothstep(.04,0.,abs(d))*.85; col+=uA*exp(-abs(d)*30.)*.12;
  return col;
}`,
abysse:`
vec3 scene(vec2 p){
  float haut=smoothstep(-.6,.6,p.y); vec3 col=mix(uC*.35,mix(uC,uB,.75)*.85,pow(haut,1.6))*(1.-.45*uProg);
  // rais de soleil venus de la surface, caustiques
  vec2 o=p-vec2(uSo.x,.95); float a=atan(o.x,-o.y); float ra=pow(n(vec2(a*9.+uS*.05,uT*.10)),2.)*.9+pow(n(vec2(a*23.-uT*.06,4.)),3.); col+=mix(uB,uA,.65)*ra*smoothstep(-.75,.55,p.y)*.75*exp(-abs(a)*1.1)*(1.-.5*uProg);
  float ca=fbm3(vec2(p.x*3.+uS*.2,p.y*7.)+uT*.15); col+=uA*pow(1.-abs(2.*ca-1.),9.)*.14*haut;
  // relief sous-marin : arches et massifs sur trois plans, de plus en plus nets
  for(int i=0;i<3;i++){ float fi=float(i), pa=.04+.06*fi; float x=p.x*(1.1+.5*fi)+uS*pa*2.+fi*9.3; float h=-.40+.36*fbm(vec2(x*1.2,fi*5.))*(1.2-.2*fi)-fi*.05+.10*pow(n(vec2(x*2.4,fi+9.)),3.); float d=h-p.y; float m=smoothstep(0.,.006+.004*(2.-fi),d); vec3 ro=mix(col*.8,uC*.22,.40+.25*fi)+uB*.12*exp(-d*12.)*(1.-.25*fi); ro*=.75+.5*fbm3(vec2(x*6.,p.y*9.)); col=mix(col,ro,m);
    // laminaires qui ondulent
    float la=.13-.02*fi; float kx=p.x+uS*(.08+.07*fi)+fi*1.7; float id=floor(kx/la); vec4 k=h4(vec2(id,fi*7.+31.)); if(k.x<.6){ float ht=-.45+.18+.34*k.y; float yy=p.y+.5; float lx=(fract(kx/la)-.5)*la+(k.z-.5)*la*.3+sin(yy*7.-uT*.9+id)*.05*yy*2.; float w=.0032*(1.-yy*.9)*(1.+2.6*pow(abs(sin(yy*34.+id*3.)),3.)); float mk=smoothstep(w+.002,w-.001,abs(lx))*step(p.y,ht); col=mix(col,uC*.28+uB*.05*(fi<.5?1.6:.6),mk); } }
  // méduses lumineuses
  for(int i=0;i<5;i++){ float fi=float(i); vec4 k=h4(vec2(fi*7.+2.,61.)); float t=uT*(.10+.05*k.x)+k.y*9.; float pu=sin(uT*1.5+fi*2.); vec2 c=vec2(mod(k.x*3.+fi*.61-uS*(.10+.12*k.z),3.2)-1.6,(k.y-.45)*.6+.05*sin(t*2.)); float R=.022+.034*k.w; vec2 q=(p-c)/R; q.x/=1.+.12*pu; float r=length(q); vec3 cj=mix(uA,vec3(1.,.55,.9),k.z*.8);
    if(r<9.){ float cl=smoothstep(1.02,.96,r)*smoothstep(-.18,-.05,q.y); col+=cj*cl*(.16+.75*pow(r,5.)+.35*exp(-length(q-vec2(0.,.25))*4.)+.22*pow(abs(cos(atan(q.y,q.x)*7.)),8.)); if(q.y<.05&&q.y>-5.){ float yy=-q.y; float te=0.; for(int j=0;j<4;j++){ float fj=float(j)-1.5; float x=fj*.42*(1.-yy*.06)+sin(yy*1.5-uT*2.+fj*1.7+fi)*.16*yy*.5; te+=.035/(abs(q.x-x)+.035)*smoothstep(1.1,0.,abs(q.x-x)); } col+=cj*te*.30*smoothstep(5.,0.,yy); } col+=cj*exp(-r*1.1)*.16; } }
  // bulles et plancton
  vec2 g=vec2(p.x*9.+uS*2.2,p.y*9.-uT*.55); vec4 k=h4(floor(g)+200.); if(k.x<.16){ vec2 f=fract(g)-.5-(k.yz-.5)*.6; float r=length(f), R=.05+.09*k.w; col+=uA*(smoothstep(.02,0.,abs(r-R))*.45+smoothstep(R*.35,0.,length(f-vec2(-R*.4,R*.4)))*.6); }
  col+=etoiles(p+vec2(uS*.05,-uT*.01),20.,.30)*.5*(.4+uProg);
  return col;
}`,
volcan:`
float mont(float x,float g){ return -.10*g+.40*exp(-abs(x)*(2.3+g*.4))+.10*(fbm(vec2(x*3.+g*9.,g))-.5)*(1.-exp(-abs(x)*8.)); }
vec3 scene(vec2 p){
  vec2 c=uSo; vec2 q=p-c; float f=fbm(p*vec2(1.5,2.2)+vec2(uS*.05+uT*.03,-uT*.04)), f2=fbm(p*vec2(3.,4.)+f*2.+vec2(uT*.05,-uT*.07)); vec3 col=mix(uC*1.1,uB*.38,smoothstep(.5,-.3,p.y)*.8); col+=mix(uB,uA,.25)*pow(f2,2.2)*1.1*exp(-length(q*vec2(.7,1.))*1.5); col*=.55+.9*f;
  col+=etoiles(p+vec2(uS*.012,0.),17.,.25)*smoothstep(.1,.45,p.y)*.5;
  // panache et gerbes de lave
  float pn=fbm(vec2(q.x*5./(1.+max(q.y,0.)*3.)+uT*.05,q.y*4.-uT*.35)); float lp=.05+.30*max(q.y,0.); float pl=smoothstep(lp,0.,abs(q.x-.10*q.y*sin(uT*.2)))*step(-.02,q.y); col=mix(col,mix(uC*.35,uB*.8,pn*exp(-q.y*3.)),pl*smoothstep(.25,.7,pn)*.85);
  for(int i=0;i<14;i++){ float fi=float(i); vec4 k=h4(vec2(fi*3.+1.,23.)); float t=fract(uT*(.28+.15*k.x)+k.y); vec2 v=vec2((k.z-.5)*.62,.50+.42*k.w); vec2 pt=vec2(v.x*t,v.y*t-.72*t*t); vec2 d=q-pt; vec2 dv=normalize(v-vec2(0.,1.44*t)); float al=dot(d,dv), tr=dot(d,vec2(-dv.y,dv.x)); col+=mix(uA,uB,t)*(.00042/(tr*tr*6.+al*al*.5+.00035))*(1.-t)*.55; }
  col+=mix(uA,vec3(1.,.9,.7),.3)*(.010/(dot(q,q*vec2(1.,2.))+.008))*(.8+.3*uBeat);
  // montagnes : le cône et ses coulées, puis deux crêtes
  float h=c.y-.40+mont(q.x,0.); float d=h-p.y; float m=smoothstep(0.,.004,d); if(m>0.){ float tx=fbm(vec2(p.x*9.+uS*.1,p.y*7.)); vec3 ro=uC*.35*(.5+tx)+uB*.16*exp(-d*9.); float dep=c.y-p.y; float co=0.; for(int i=0;i<5;i++){ float fi=float(i)-2.; float x=fi*.10*dep*2.6+fi*.012+.035*(fbm3(vec2(dep*7.,fi*3.+2.))-.5)*(1.+dep*6.); float w=.004+.012*dep; co+=smoothstep(w*2.2,0.,abs(q.x-x))*(.55+.6*n(vec2(dep*26.-uT*1.5,fi*7.)))*smoothstep(.72,.1,dep+abs(fi)*.07); } ro+=mix(uB,uA,clamp(co*.7,0.,1.))*co*1.15; col=mix(col,ro,m); }
  for(int i=0;i<2;i++){ float fi=float(i); float x=p.x*(1.2+fi*.5)+uS*(.07+.08*fi)+fi*5.; float hh=-.24-.09*fi+.20*fbm(vec2(x*1.8,fi+4.))+.06*abs(fract(n(vec2(x*1.4,fi))*3.)-.5); float dd=hh-p.y; float mm=smoothstep(0.,.003,dd); col=mix(col,uC*(.20-.07*fi)*(.6+.7*fbm3(vec2(x*9.,p.y*12.))),mm); col+=uB*mm*exp(-dd*75.)*.55; }
  // lac de lave au premier plan
  float ho=-.345; if(p.y<ho){ float z=ho-p.y; vec2 s=vec2((p.x*.5+uS*.3)/(z+.05),log(z+.03)*3.2-uT*.10); float cr=fbm(s*1.6); float v=pow(1.-abs(2.*cr-1.),5.); col=mix(uC*.35,mix(uB*.7,uA,v),.22+.75*v)*(.55+.6*n(s*5.+uT*.3)); col+=uB*exp(-z*34.)*.5; }
  return col;
}`,
aurore:`
float crete(float x,float g){ float a=fbm(vec2(x*1.5,g)), b=1.-abs(2.*fbm(vec2(x*2.6+7.,g+3.))-1.); return .42*a+.16*b*b; }
vec3 ciel(vec2 p){
  vec3 c=mix(uC*1.3,uC*.45,smoothstep(-.3,.5,p.y))+uB*.06*exp(-abs(p.y+.15)*5.); c+=etoiles(p+vec2(uS*.012,0.),20.,.55)+etoiles(p*rot(.7)+vec2(uS*.018,2.),36.,.45)*.45; float vl=fbm(p*rot(.6)*vec2(1.4,5.)+vec2(uS*.02,0.)); c+=mix(uB,uC*3.,.5)*pow(vl,4.)*.8;
  for(int i=0;i<4;i++){ float fi=float(i); float x=p.x*(.9+.22*fi)+uS*.02*(1.+fi)+fi*3.1; float b=-.06+.085*fi+.20*(fbm3(vec2(x*.9+uT*.035*(1.+fi*.3),fi*4.+uT*.02))-.5)+.035*sin(x*5.+uT*.35+fi); float h=p.y-b; if(h>-.02){ float st=.35+.95*pow(n(vec2(x*34.+3.*sin(h*5.+uT*.3),fi*9.+uT*.5)),1.6)*(.5+.7*n(vec2(x*9.-uT*.25,fi))); float ht=.16+.14*n(vec2(x*2.2+uT*.12,fi+20.)); float in1=smoothstep(-.02,.012,h)*exp(-max(h,0.)/ht*1.7); vec3 k=mix(uA,mix(uB,vec3(.95,.3,.75),.35),smoothstep(0.,ht*1.9,h)); c+=k*in1*st*(.80-.12*fi)*(1.+.25*uBeat); c+=uA*exp(-abs(h)*75.)*.35*st; } }
  return c;
}
vec3 monts(vec2 p,vec3 c){
  for(int i=0;i<3;i++){ float fi=float(i); float e=1.+.35*fi; float x=p.x*e+uS*(.03+.05*fi)*e+fi*7.7; float h=-.30-.055*fi+crete(x,fi*5.+1.)*(.95-.2*fi)-.06; float d=h-p.y; float m=smoothstep(0.,.0035,d); if(m<=0.) continue; float dx=(crete(x+.012,fi*5.+1.)-crete(x-.012,fi*5.+1.))/.024; float rid=fbm(vec2(x*7.+d*5.,p.y*9.+d*3.)); float pe=clamp(.5-dx*.55+(rid-.5)*1.4,0.,1.); vec3 ne=mix(uC*1.3+uB*.05,mix(uA,vec3(.70,.82,1.),.5)*.72,smoothstep(.25,.85,pe)); ne=mix(ne,uC*.40,smoothstep(.52,.66,fbm(vec2(x*5.,p.y*13.+3.)))*smoothstep(.02,.16,d)); ne=mix(ne,c*.5+uC*.5,.42-.18*fi); c=mix(c,ne,m); c+=uA*m*exp(-d*150.)*.28; }
  return c;
}
vec3 scene(vec2 p){
  float ho=-.265; if(p.y>ho){ return monts(p,ciel(p)); }
  float z=ho-p.y; float w=(n(vec2(p.x*2.2/(z+.05)+uS*.7,log(z+.02)*22.+uT*.5))-.5); vec2 r=vec2(p.x+w*.035*(.4+z*5.),2.*ho-p.y+w*.02); vec3 c=monts(r,ciel(r))*(.62-.6*z); vec2 g=vec2((p.x*.9+uS*.25)/(z+.10),log(z+.03)*2.6); float fi=1.-abs(2.*fbm(g*1.3)-1.); c+=mix(uA,vec3(1.),.5)*pow(fi,20.)*.30; return c+uC*.12;
}`,
givre:`
float pic(float x,float g){ float a=0.,w=.5; for(int i=0;i<5;i++){ float k=n(vec2(x,g+float(i)*3.)); a+=w*(1.-abs(2.*k-1.)); x=x*2.07+3.1; w*=.47; } return a; }
vec3 scene(vec2 p){
  vec2 q=p-uSo; float r=length(q); vec3 c=mix(mix(uB,uA,.45)*.80,mix(uC,uB,.55)*.85,smoothstep(-.20,.5,p.y)); float nu=fbm(vec2(p.x*1.3+uS*.04+uT*.012,p.y*5.5)); c=mix(c,uA*.88,smoothstep(.50,.82,nu)*.60);
  // soleil bas, halo à 22° et parhélies
  c+=mix(uA,vec3(1.,.92,.78),.6)*(.0050/(r*r+.0035))*.55; float ha=abs(r-.30); c+=mix(vec3(1.,.72,.55),uA,smoothstep(.28,.33,r))*exp(-ha*ha*2200.)*.26; vec2 ph=(abs(q)-vec2(.30,0.))*vec2(26.,15.); c+=vec3(1.,.85,.7)*exp(-dot(ph,ph))*.45; c+=uA*exp(-abs(q.x)*55.)*exp(-abs(q.y)*5.)*.22;
  for(int i=0;i<4;i++){ float fi=float(i); float e=.9+.38*fi; float x=p.x*e+uS*(.02+.045*fi)*e+fi*11.3; float H=-.40-.05*fi; float h=H+pic(x*1.15,fi*8.+2.)*(.47-.08*fi); float d=h-p.y; float m=smoothstep(0.,.003,d); if(m<=0.) continue;
    // arêtes qui descendent du sommet : un versant au soleil, l'autre dans l'ombre bleue
    float xx=x+(fbm3(vec2(x*5.+fi,p.y*6.))-.5)*.16*smoothstep(0.,.12,d)+d*.30*sin(x*9.+fi*2.); float g=pic(xx*1.15+.016,fi*8.+2.)-pic(xx*1.15-.016,fi*8.+2.); float lu=smoothstep(-.035,.035,g*sign(uSo.x-p.x)); lu=mix(lu,.5,smoothstep(.10,.45,d)*.5);
    vec3 om=mix(uC,uB,.50)*.52, so=mix(uA,vec3(1.,.95,.88),.45)*.90; vec3 ne=mix(om,so,lu); ne*=.86+.28*fbm3(vec2(xx*14.,p.y*22.)); float ro=smoothstep(.56,.66,fbm(vec2(xx*7.,p.y*9.+fi*5.)))*smoothstep(.02,.08,d); ne=mix(ne,uC*(.45+.5*lu),ro*.8);
    float br=clamp(.60-.19*fi+.45*smoothstep(.06,.34,d),0.,.92); ne=mix(ne,mix(uB,uA,.45)*.70,br); c=mix(c,ne,m); }
  float br=fbm(vec2(p.x*1.6+uS*.2+uT*.03,p.y*6.)); c=mix(c,uA*.66,smoothstep(-.22,-.5,p.y)*(.30+.5*br));
  return c;
}`
};
const FOND = `
uniform float uLum;
void main(){ vec2 uv=gl_FragCoord.xy/uRes; if(couture(uV.xy+vec2(uv.x,1.-uv.y)*uV.zw)<0.) discard; vec2 p=vec2((uv.x-.5)*uRes.x/uRes.y,uv.y-.5); vec3 c=max(vec3(0.),scene(p))*uLum; float m=max(c.r,max(c.g,c.b)); c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.+.55*smoothstep(.25,1.1,m))); m=max(c.r,max(c.g,c.b)); if(m>.42) c*=(.42+.44*(1.-exp(-(m-.42)/.6)))/m; o=vec4(c,1.); }`;
// ---- murs : distance exacte au bord (même forme que la collision), matière animée propre à chaque acte ----
const GRILLE = `
uniform sampler2D uG,uF,uDi; uniform vec2 uGS,uSol,uJ; uniform float uJk;
int typ(ivec2 c){ if(c.y<0||c.y>=int(uGS.y)) return 1; if(c.x<0||c.x>=int(uGS.x)) return (c.y==0||c.y==int(uGS.y)-1)?1:0; return int(texelFetch(uG,c,0).r*255.+.5); }
float bx(vec2 p){ vec2 d=abs(p-.5)-.5; return length(max(d,0.))+min(max(d.x,d.y),0.); }
uniform vec4 uTr[10]; uniform int uTn; float gTr; // terriers des pattes : x de gauche, x de droite, côté (1 sol, -1 plafond), graine
float puits(vec2 p){ float m=9.; for(int i=0;i<uTn;i++){ vec4 t=uTr[i]; float c=(t.x+t.y)*.5; if(abs(p.x-c)>2.4) continue; float y=t.z>0.?p.y-9.:1.-p.y; if(y<-.7) continue; float k=p.x>c?1.:5.; float hw=(t.y-t.x)*.5+.05+.17*exp(-max(y,0.)*6.)+(n(vec2(p.y*2.1+t.w*7.,k+t.w*3.))-.5)*.20*smoothstep(0.,.3,y)+(n(vec2(p.y*8.+t.w,k+9.))-.5)*.07; m=min(m,max(abs(p.x-c)-hw,-y)); } return m; }
float gBr; // distance à la roche brisée la plus proche
// murs déplacés hors des cases : autour d'eux, la carte graphique lit une liste exacte de rectangles pleins ou vides au lieu de la grille
uniform highp sampler2D uDe; uniform int uDn;
vec4 de(int i){ return texelFetch(uDe,ivec2(i&1023,i>>10),0); }
bool decale(vec2 p,inout float plein,inout float vide){
  ivec2 c=ivec2(floor(p)); if(uDn==0||c.x<0||c.y<0||c.x>=int(uGS.x)||c.y>=int(uGS.y)) return false;
  vec4 q=de(c.y*int(uGS.x)+c.x); int nb=int(q.y+.5), i0=int(q.x+.5); if(nb==0) return false; float x=-9.;
  for(int i=0;i<nb;i++){ vec4 r=de(i0+i*2), k=de(i0+i*2+1); vec2 f=abs(p-r.xy)-r.zw; float b=length(max(f,0.))+min(max(f.x,f.y),0.);
    if(k.x<.5) vide=min(vide,b); else if(k.x<1.5) plein=min(plein,b); else if(k.x>3.5){ gBr=min(gBr,b); vide=min(vide,b); }
    else { float h=dot(p-r.xy,k.yz)+k.w; plein=min(plein,max(b,h)); if(k.x<2.5) vide=min(vide,max(b,-h)); else x=max(x,-max(b,h)); } }
  vide=max(vide,x); return true; }
void dist(vec2 p,out float plein,out float vide){
  ivec2 c=ivec2(floor(p)); plein=1.; vide=1.; gBr=1.;
  if(!decale(p,plein,vide)) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ ivec2 k=c+ivec2(i,j); int t=typ(k); vec2 f=p-vec2(k); float b=bx(f); if(t==6){ gBr=min(gBr,b); t=0; }
    if(t==0) vide=min(vide,b); else if(t==1) plein=min(plein,b);
    else { float h = t==2 ? 1.-f.x-f.y : t==3 ? f.x-f.y : t==4 ? f.x+f.y-1. : f.y-f.x; h*=.70711; plein=min(plein,max(b,h)); vide=min(vide,max(b,-h)); } }
  gTr=uTn>0?puits(p):9.; if(gTr<2.){ plein=max(plein,-gTr); vide=min(vide,gTr); }
}
vec2 voro(vec2 x,out vec2 idm){ vec2 n0=floor(x),f=fract(x); float a=8.,b=8.; idm=n0; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec4 h=h4(n0+g+120.); vec2 r=g+.5+(h.xy-.5)*.8-f; float d=dot(r,r); if(d<a){ b=a; a=d; idm=n0+g; } else if(d<b) b=d; } return sqrt(vec2(a,b)); }
float li(float d,float w){ return smoothstep(w,w*.35,abs(d)); }
`;
const MURS = `
uniform int uPat; uniform float uMur,uMotif,uNeon,uRel;
vec2 med(vec2 w,float t){ return (fract(w/t+.31)-.5)*t; }
float roue(vec2 f,float R,float nb,float a0){ float r=length(f), a=atan(f.y,f.x)+a0; float de=R+.07*R*smoothstep(-.4,.4,cos(a*nb)); float m=smoothstep(de,de-.05,r);
  float tr=smoothstep(.32*R,.32*R+.05,r)*smoothstep(.76*R,.76*R-.05,r)*smoothstep(.15,.20,abs(fract(a/TAU*6.)-.5)); m*=1.-tr; return m-.22*li(r-.86*R,.05)+.3*smoothstep(.22*R,.12*R,r)-.5*smoothstep(.07*R,.05*R,r); }
vec2 hexa(vec2 g,out vec2 id){ vec2 s=vec2(1.,1.7320508); vec2 a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5; vec2 h=dot(a,a)<dot(b,b)?a:b; id=floor((g-h)*2.+.5); return vec2(.5-max(abs(h.x),abs(h.x)*.5+abs(h.y)*.866),0.); }
float rosace(vec2 c,out float r,out float a){ r=length(c); a=atan(c.y,c.x)+uT*.03; float l=min(min(abs(r-2.45),abs(r-1.62)),abs(r-.62)); float n1=r>1.62?24.:12.; if(r>.62&&r<2.45) l=min(l,abs(fract(a/TAU*n1)-.5)/n1*TAU*r); l=min(l,abs(r-(1.62+.62*abs(cos(a*6.))))); return min(l,abs(r-(.62+.72*abs(sin(a*3.))))); }
// relief de chaque matière (0 = creux, 1 = sommet)
float soie(vec2 w){ vec2 c=med(w+vec2(0.,2.3)*floor(w.x/9.+.31),9.); float r=length(c), a=atan(c.y,c.x); float k=a/TAU*13.; float m=smoothstep(.030,.008,abs(fract(k)-.5)/13.*TAU*r)*step(r,3.7); float q=r*2.3*(1.+.10*(1.-pow(abs(fract(k+.5)*2.-1.),2.))); m=max(m,smoothstep(.030,.008,abs(fract(q)-.5)/2.3)*step(r,3.1)*step(.25,h4(vec2(floor(q),floor(k+.5))).x)); return m*smoothstep(.30,.55,n(w*.7+4.)); }
float voile(vec2 w){ return pow(1.-abs(2.*fbm3(w*vec2(.55,.8)+2.*fbm3(w*.4))-1.),7.)*(.45+.75*n(vec2(w.x*3.+w.y*7.,w.y*2.))); }
float haut(vec2 w){
  if(uPat==13){ float f=fbm(w*vec2(.42,.8)+1.3*fbm3(w*.38)); float y=w.y*1.5+f*3.2+.12*w.x, k=fract(y); float l=h4(vec2(floor(y),3.)).x; return .16+.34*smoothstep(0.,.16,k)*(.55+.45*l)+.12*k+.34*fbm(w*vec2(1.9,3.1))+.05*n(w*13.)+.10*soie(w); }
  if(uPat==14){ vec2 q=w+.45*vec2(fbm3(w*1.2),fbm3(w*1.2+7.)), i1,i2; vec2 a=voro(q*.50,i1), b=voro(q*1.55,i2); vec4 k=h4(i1+60.); vec2 f=q*.50-i1-.5; float e=a.y-a.x, e2=b.y-b.x; return smoothstep(.0,.13,e)*(.42+dot(f,(k.xy-.5)*1.1)+.16*smoothstep(0.,.10,e2))+.34*(fbm(w*2.7)-.35)+.05*n(w*15.); }
  if(uPat==0){ vec2 c=med(w,6.); float r=length(c), a=atan(c.y,c.x);
    if(r<2.05){ float h=.72*smoothstep(2.05,1.95,r)-.4*li(r-1.78,.07)-.4*li(r-1.12,.06)-.35*li(r-(1.16+.52*abs(cos(a*6.))),.07)-.3*li(r-(.5+.5*abs(sin(a*4.))),.05); return h+.35*smoothstep(.42,.1,r); }
    vec2 g=w/vec2(2.,1.); g.x+=.5*mod(floor(g.y),2.); vec2 f=fract(g); float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y)); return smoothstep(0.,.08,e)*(.42+.14*h4(floor(g)).x)-.28*smoothstep(.55,.72,fbm3(w*1.9))+.10*n(w*9.); }
  if(uPat==1){ vec2 id; vec2 v=voro(w*.85+.22*vec2(n(w*2.),n(w*2.+9.)),id); return smoothstep(.02,.30,v.y-v.x)*(.45+.4*h4(id).y)+.28*fbm3(w*2.6); }
  if(uPat==2){ vec2 g=rot(.45)*w*vec2(1.05,.5); vec2 id; vec2 v=voro(g,id); vec4 h=h4(id+50.); vec2 f=g-id-.5; float ar=abs(dot(f,vec2(.96,.28))+(h.z-.5)*.3); return smoothstep(0.,.05,v.y-v.x)*(.95-ar*1.5+dot(f,(h.xy-.5)*1.3)); }
  if(uPat==3){ float s=mod(floor(w.x/3.)+floor(w.y/3.),2.)<.5?1.:-1.; float A=roue((fract(w/3.)-.5)*3.,1.43,18.,uT*.30*s+(s<0.?.1745:0.)); if(A>.04) return .42+.58*A; vec2 q=w/2.2+.37; s=mod(floor(q.x)+floor(q.y),2.)<.5?1.:-1.; return .40*roue((fract(q)-.5)*2.2,1.02,14.,-uT*.42*s); }
  if(uPat==4){ float y=w.y+.9*fbm3(vec2(w.x*.22,w.y*.4))+.16*sin(w.x*.5); float k=abs(fract(y*1.5)-.5)*2.; return pow(1.-k*k,.6)*(.5+.4*n(vec2(floor(y*1.5)*3.,w.x*.3)))+.05*n(vec2(w.x*1.5,y*30.)); }
  if(uPat==5){ vec2 id; float e=hexa(w*1.15,id).x; float q=h4(id+9.).x; return smoothstep(0.,.10,e)*(.25+.5*q+.25*sin(id.x*.35+id.y*.22-uT*1.5))-.18*li(e-.22,.03); }
  if(uPat==6){ float r,a; float l=rosace(med(w,5.4),r,a); if(r>2.45){ vec2 id; vec2 v=voro(w*1.3,id); l=min(l,(v.y-v.x)*.4); } return smoothstep(.085,.03,l)+.10*n(w*6.); }
  if(uPat==8){ float z=n(w*.33+3.); float zz=smoothstep(.46,.54,z+(n(w*2.5)-.5)*.12); float hc=.30+.42*smoothstep(.05,.75,abs(sin(fbm3(w*.8+2.)*15.)))+.10*n(w*8.); if(zz>.995) return hc; vec2 id; vec2 v=voro(w*1.9,id); vec4 k=h4(id+20.); float R=.20+.16*k.x; return mix(.50*fbm3(w*1.7)+.14*n(w*7.)+(k.y>.62?.42*smoothstep(R+.10,R-.02,v.x)-.40*smoothstep(R*.62,R*.3,v.x):0.),hc,zz); }
  if(uPat==11){ vec2 c=med(w,9.); float r=length(c), a=atan(c.y,c.x); float k=.46*smoothstep(0.,1.,fbm3(w*1.6));
    if(r<2.3){ float sp=fract(r*1.05-a/TAU); float tr=smoothstep(.40,.30,abs(sp-.5))*smoothstep(.35,.5,r)*smoothstep(2.28,2.15,r); float ec=abs(fract(r*4.2+a*3.)-.5)+abs(fract(r*4.2-a*3.)-.5); return .18+tr*(.50+.22*smoothstep(.2,.8,ec))+.45*smoothstep(.32,.22,r)+.08*n(w*8.); }
    vec2 g=w/vec2(2.4,1.2); g.x+=.37*mod(floor(g.y),2.); vec2 f=fract(g); vec2 q=vec2(min(f.x,1.-f.x)*2.4,min(f.y,1.-f.y)*1.2); float e=min(q.x,q.y)+.05*(n(w*5.)-.5); float b=smoothstep(.02,.14,e); vec4 h=h4(floor(g)+33.); float gl=h.x>.62?.22*li(abs(max(abs(f.x-.5)*2.4,abs(f.y-.5)*1.2)-.32),.06)+.16*li(length((f-.5)*vec2(2.4,1.2))-.16,.05):0.; return b*(.50+.16*h.y)-gl*b-.22*smoothstep(.60,.75,fbm(w*1.5+4.))+.12*k+.05*n(w*11.); }
  if(uPat==12){ float vo=fbm3(w*.32); vec2 g=vec2(w.x*.95+vo*2.,w.y*1.1+sin(w.x*.5)*.5); vec2 a=vec2(g.x+g.y,g.x-g.y); vec2 f=fract(a); float h=min(min(f.x,f.y),min(1.-f.x,1.-f.y)*1.5); float car=.14*smoothstep(.09,.0,abs(f.x-f.y))*smoothstep(0.,.3,h); float zz=smoothstep(.50,.58,n(w*.28+8.)); return mix(.25+.5*smoothstep(0.,.22,h)*(.7+.5*h4(floor(a)).x)+car,.50*fbm(w*1.4)+.22,zz)+.06*n(w*9.); }
  if(uPat==9){ vec2 id; vec2 v=voro(rot(.35)*w*vec2(.50,.32)+.10*fbm3(w),id); vec4 k=h4(id+11.); vec2 g=rot(.35)*w*vec2(.50,.32)-id-.5; return .52+dot(g,(k.xy-.5)*1.5)+.10*fbm3(w*2.2)-.30*li(v.y-v.x,.035); }
  if(uPat==10){ float f=fbm(w*vec2(.55,.9)+1.5*fbm3(w*.4)); float ri=1.-abs(2.*f-1.); float g=fract(f*7.); return .25+.45*ri*ri+.16*smoothstep(0.,.25,g)*smoothstep(1.,.9,g)+.16*fbm3(w*3.2); }
  vec2 c=med(w,7.); float r=length(c), a=atan(c.y,c.x)+uT*.05; float h=.5; if(r<2.6) h-=.35*(li(r-2.45,.05)+li(r-2.05,.04)+li(r-1.1,.05))+.3*li(abs(fract(a/TAU*28.)-.5)/28.*TAU*r,.035)*step(2.1,r)*step(r,2.4)+.3*li(r*cos(mod(a,TAU/3.)-TAU/6.)-.55,.04)*step(r,1.1)+.3*li(r*cos(mod(a+TAU/6.,TAU/3.)-TAU/6.)-.55,.04)*step(r,1.1);
  vec2 s=w*.36; vec2 q=vec2(fbm3(s),fbm3(s+4.)); float f=fbm(s+q*2.2); return h+.45*smoothstep(.925,.985,1.-abs(2.*f-1.));
}
void mati(vec2 w,float h,out vec3 al,out vec3 em,out float sp){
  em=vec3(0.); sp=.3; float flux=.5+.5*sin(w.x*.5-uT*1.8+w.y*.6); float fl=flux*flux*flux;
  if(uPat==13){ float f=fbm(w*vec2(.42,.8)+1.3*fbm3(w*.38)); float y=w.y*1.5+f*3.2+.12*w.x, l=h4(vec2(floor(y),3.)).x; al=mix(uC*1.2+vec3(.030,.026,.026),mix(vec3(.25,.215,.195),uB*.55,.38),.25+.75*l*fbm3(w*1.3))*(.50+.85*fbm(w*3.4)); al=mix(al,al*vec3(.5,.62,.5),smoothstep(.55,.75,fbm3(w*.9+30.))*.6); sp=.95; float v=voile(w), t=soie(w); al=mix(al,vec3(.50,.48,.45),clamp(v*.42+t*.55,0.,.8)); em=uA*(t*.05+pow(n(w*27.),16.)*.5*(.5+.5*sin(uT*1.6+w.x*9.))); }
  else if(uPat==14){ vec2 q=w+.45*vec2(fbm3(w*1.2),fbm3(w*1.2+7.)), i1,i2; vec2 a=voro(q*.50,i1), b=voro(q*1.55,i2); float e=a.y-a.x, e2=b.y-b.x, g=fbm(w*3.1); al=mix(vec3(.060,.046,.046),vec3(.205,.145,.125),g)*(.65+.6*h4(i1+60.).z)+uC*.35; al=mix(al,vec3(.26,.075,.035)*(.5+g),smoothstep(.56,.76,fbm3(w*1.1+12.))*.6); sp=.75; float m=smoothstep(.34,.66,fbm3(w*.26+vec2(uT*.025,3.))), pu=.75+.25*sin(uT*1.1+w.x*.7+w.y); vec3 br=mix(uB,mix(uA,vec3(1.,.62,.22),.55),exp(-e*26.)); em=br*(exp(-e*30.)*1.9+exp(-e*6.)*.16)*(.10+1.15*m)*pu+mix(uB,uA,.5)*exp(-e2*24.)*.55*m*m*pu;
    vec2 c=med(w,13.); float r=length(c); if(r<2.6){ float an=atan(c.y,c.x)+uT*.04; float l=li(r-2.45,.05)+li(r-2.10,.035)+(li(r*cos(mod(an,TAU/3.)-TAU/6.)-1.02,.035)+li(r*cos(mod(an+TAU/6.,TAU/3.)-TAU/6.)-1.02,.035))*step(r,2.10)+li(abs(fract(an/TAU*28.)-.5)/28.*TAU*r,.03)*step(2.12,r)*step(r,2.42)*.8; l*=.45+.75*n(w*3.); al*=1.-.5*min(l,1.); em+=mix(uA,vec3(1.,.55,.2),.4)*l*.50*(.6+.4*uBeat); } }
  else if(uPat==0){ vec2 c=med(w,6.); float r=length(c), a=atan(c.y,c.x); al=mix(uC*1.5,mix(uB,uA,.4)*.42,.55)*(.7+.6*fbm3(w*1.3)); if(r<2.05){ al=uA*vec3(.62,.50,.40); sp=1.1; float l=li(r-1.78,.05)+li(r-1.12,.045)+li(r-(1.16+.52*abs(cos(a*6.))),.05); em=uA*l*(.12+.75*pow(max(0.,sin(a*2.-uT*1.1+floor(w.x/6.))),5.)); em+=uA*.35*smoothstep(.40,.05,r)*(.5+.5*uBeat); } }
  else if(uPat==1){ vec2 id; vec2 v=voro(w*.85+.22*vec2(n(w*2.),n(w*2.+9.)),id); float e=v.y-v.x, ch=.25+1.1*fbm3(w*.6+vec2(-uT*.22,uT*.1)); al=(uC*.55+vec3(.055,.05,.055))*(.55+.9*fbm3(w*2.7)); em=mix(uB,uA,exp(-e*18.))*(exp(-e*13.)*1.5+exp(-e*4.)*.22)*ch*ch*1.5; sp=.5; }
  else if(uPat==2){ vec2 g=rot(.45)*w*vec2(1.05,.5); vec2 id; vec2 v=voro(g,id); vec4 k=h4(id+50.); al=mix(uB,uA,smoothstep(.25,.75,k.w))*(.35+.35*k.x); em=al*(.10+.35*pow(max(0.,sin(uT*.7+k.z*25.)),6.))+al*.5*smoothstep(.35,0.,length(g-id-.5)); sp=1.5; }
  else if(uPat==3){ al=h>.42?mix(uA*vec3(.62,.50,.36),uA*.75,h-.4):mix(uC*1.2,uB*.5,h*2.); sp=h>.42?1.3:.7; em=uB*.10*step(h,.06); vec2 f=(fract(w/3.)-.5)*3.; em+=uA*.7*smoothstep(.12,.05,length(f))*(.35+.65*uBeat)+uB*.5*li(length(f)-.36,.05)*fl; }
  else if(uPat==4){ float y=w.y+.9*fbm3(vec2(w.x*.22,w.y*.4))+.16*sin(w.x*.5); float id=floor(y*1.5); al=mix(uC*1.8,uB*.34,h*.9); sp=1.2; float k=fract(y*1.5); em=mix(uB,uA,h4(vec2(id,5.)).x)*li(k-.5,.10)*pow(n(vec2(w.x*.45-uT*(1.3+2.*h4(vec2(id,8.)).x),id*3.)),4.)*3.2; em+=uA*.35*li(min(k,1.-k),.035)*(.2+fl); }
  else if(uPat==5){ vec2 id; float e=hexa(w*1.15,id).x; float q=h4(id+9.).x; al=mix(uC*1.9,mix(uB,uA,q)*.40,.55); sp=1.; em=mix(uB,uA,q)*(smoothstep(.07,0.,e)*.55+smoothstep(.1,.3,e)*.75*pow(max(0.,sin(id.x*.22+id.y*.15-uT*2.2+q*2.)),12.)+.35*li(e-.22,.03)*step(.6,q)); }
  else if(uPat==6){ float r,a; float l=rosace(med(w,5.4),r,a); vec2 id=vec2(floor(a/TAU*(r>1.62?24.:12.)+.5),r>1.62?2.:r>.62?1.:0.)+vec2(step(1.62+.62*abs(cos(a*6.)),r)*30.,step(.62+.72*abs(sin(a*3.)),r)*7.); if(r>2.45){ vec2 v; vec2 d=voro(w*1.3,v); id=v; l=min(l,(d.y-d.x)*.4); } vec4 k=h4(id+3.); float ve=smoothstep(.04,.10,l); vec3 t=k.x<.5?mix(uB,uA,k.y*.5):k.x<.8?mix(uA,uB*vec3(.5,.35,1.4),k.y):mix(uB*vec3(.55,.2,1.1),uA,k.z*.4); al=mix(vec3(.10,.085,.10),t*.3,ve); em=t*ve*(.26+.55*k.w)*(.7+.3*sin(uT*.9+k.z*20.))*(1.+.8*fl*uBeat)*(.75+.5*n(w*4.)); sp=1.2; }
  else if(uPat==8){ float z=n(w*.33+3.); sp=.6; float zz=smoothstep(.46,.54,z+(n(w*2.5)-.5)*.12); vec3 ac=vec3(0.),ec=ac; if(zz>0.){ float q=fbm3(w*.8+2.)*15.; float l=abs(sin(q)); ac=mix(uC*1.2,mix(uB,vec3(.95,.45,.55),smoothstep(.55,.75,n(w*.2+9.)))*.55,smoothstep(.1,.8,l)); ec=uA*pow(1.-l,10.)*(.20+.65*fl); } { vec2 id; vec2 v=voro(w*1.9,id); vec4 k=h4(id+20.); float R=.20+.16*k.x; al=mix(uC*1.7,vec3(.40,.36,.32),.35)*(.5+.8*fbm3(w*2.)); if(k.y>.62){ float t=smoothstep(R+.06,R,v.x); vec3 ct=k.z<.4?vec3(.95,.42,.48):k.z<.7?uB:vec3(.95,.70,.35); al=mix(al,ct*.5,t); em=mix(uA,ct,.4)*smoothstep(R*.5,0.,v.x)*(.25+.55*pow(max(0.,sin(uT*.9+k.w*30.)),3.)); } } al=mix(al,ac,zz); em=mix(em,ec,zz); }
  else if(uPat==11){ al=mix(mix(vec3(.30,.29,.23),uC*1.6,.35),vec3(.42,.37,.25),n(w*.5))*(.55+.75*fbm(w*2.2)); vec2 c=med(w,9.); float r=length(c), a=atan(c.y,c.x); sp=.35; if(r<2.3){ float s2=fract(r*1.05-a/TAU); float tr=smoothstep(.40,.30,abs(s2-.5))*smoothstep(.35,.5,r); al=mix(al,mix(uA,vec3(.85,.62,.25),.7)*.62,tr*.8); sp=mix(.35,1.2,tr); em=uA*li(abs(s2-.5)-.40,.05)*(.10+.65*pow(max(0.,sin(r*3.-uT*1.4)),5.))*step(.4,r); em+=vec3(1.,.5,.12)*smoothstep(.17,.05,r)*(.55+.45*uBeat); }
    float mo=smoothstep(.46,.66,fbm(w*vec2(.9,.6)+2.)+.10*(1.-h)); vec3 mc=mix(vec3(.10,.17,.05),uB*.42,.45)*(.45+1.2*pow(n(w*13.),1.5)+.3*n(w*31.)); al=mix(al,mc,mo); sp*=1.-.8*mo; float lx=w.x*1.3+.35*sin(w.y*1.4+floor(w.x*1.3)); float lf=fract(lx)-.5; float fe=.035+.11*pow(abs(sin(w.y*5.5+floor(lx)*3.)),3.); float lia=smoothstep(fe,fe*.7,abs(lf))*step(.72,h4(vec2(floor(lx),71.)).x); al=mix(al,mix(vec3(.07,.15,.04),uB*.5,.45)*(.6+.9*n(w*18.)),lia); sp*=1.-.5*lia; }
  else if(uPat==12){ float vo=fbm3(w*.32); vec2 g=vec2(w.x*.95+vo*2.,w.y*1.1+sin(w.x*.5)*.5); vec2 a=vec2(g.x+g.y,g.x-g.y); vec2 f=fract(a); float q=min(min(f.x,f.y),1.-max(f.x,f.y)); float zz=smoothstep(.50,.58,n(w*.28+8.)); vec4 k=h4(floor(a)); vec3 ec=mix(uC*2.1+vec3(.03),mix(uB,uA,.3)*.46,smoothstep(.35,.8,n(g*.35))*.8)*(.6+.6*k.y); al=mix(ec,mix(vec3(.24,.20,.16),uC*1.8,.5)*(.5+.9*fbm3(w*2.5)),zz); sp=mix(1.15,.35,zz); em=mix(uB,uA,.6)*smoothstep(.07,.0,q)*(.10+.75*fl)*(1.-zz)*.8; }
  else if(uPat==9){ vec2 id; vec2 v=voro(rot(.35)*w*vec2(.50,.32)+.10*fbm3(w),id); vec4 k=h4(id+11.); float fi=pow(1.-abs(2.*fbm(w*.7+k.xy*7.)-1.),16.); al=mix(mix(uC*1.7,uB*.75,.45),uA*.62,.25+.35*k.z)*(.65+.5*fbm3(w*1.1)); em=mix(uB,uA,.6)*(.07+.10*k.w)+vec3(.85,.95,1.)*(fi*.30+li(v.y-v.x,.03)*.16); vec2 b=w*3.1; vec4 q=h4(floor(b)+90.); if(q.x<.22) em+=uA*li(length(fract(b)-.5-(q.yz-.5)*.6)-.05-.08*q.w,.028)*.30; sp=1.6; }
  else if(uPat==10){ al=mix(uC*1.6+vec3(.035),uB*.22,.25)*(.45+1.*fbm3(w*1.4)); em=vec3(0.); float vn=1.-abs(2.*fbm(w*.5+4.)-1.); em=uA*smoothstep(.955,.99,vn)*(.22+.7*fl); sp=.5; }
  else { vec2 s=w*.36; vec2 q=vec2(fbm3(s),fbm3(s+4.)); float f=fbm(s+q*2.2); float v=smoothstep(.92,.975,1.-abs(2.*f-1.)); al=mix(uC*2.*(.5+1.*fbm3(w*1.1))+vec3(.05,.04,.045),uA*vec3(.72,.60,.46),v); sp=mix(.9,1.5,v); vec2 c=med(w,7.); float r=length(c); float l=0.; if(r<2.6){ float a=atan(c.y,c.x)+uT*.05; l=li(r-2.45,.045)+li(r-2.05,.035)+li(r-1.1,.045)+(li(r*cos(mod(a,TAU/3.)-TAU/6.)-.55,.03)+li(r*cos(mod(a+TAU/6.,TAU/3.)-TAU/6.)-.55,.03))*step(r,1.1)+li(abs(fract(a/TAU*28.)-.5)/28.*TAU*r,.03)*step(2.1,r)*step(r,2.4)*.7+.35*smoothstep(.22,.05,r); } em=uA*(l*(.42+.8*pow(max(0.,sin(atan(c.y,c.x)*2.-uT*1.5)),4.))+v*.28+v*1.2*pow(n(s*2.5-uT*.3),3.)); }
}
// bord d'un trou : cassure irrégulière au lieu du carré de la case
void distB(vec2 p,out float pl,out float vi){ dist(p,pl,vi); if(gBr<.5){ float b=gBr, k=smoothstep(.5,.12,b); vec2 id; vec2 v=voro(p*2.1,id); vec4 h=h4(id+7.); vec2 q=p+((h.xy-.5)*.62+(vec2(n(p*6.),n(p*6.+9.))-.5)*.20)*k; dist(q,pl,vi); gBr=b; } }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; vec2 w=uV.xy+vec2(uv.x,1.-uv.y)*uV.zw; float px=uV.w/uRes.y;
  float dm=couture(w); if(dm<0.) discard;
  vec3 c=texelFetch(uF,ivec2(gl_FragCoord.xy),0).rgb; float pl,vi; distB(w,pl,vi); float tr0=gTr; float fra=max(smoothstep(.55,.10,gBr),smoothstep(.30,.03,tr0)); float aa=px*.75;
  float m=smoothstep(-aa,aa,max(vi,0.)-max(pl,0.)); float dep=max(vi,0.); vec3 r;
  vec3 cj=mix(uA,vec3(1.),.35);
  vec2 dj=uJ-w; vec3 air=c*(1.-.55*exp(-max(pl,0.)*4.5))+mix(uB,uA,.6)*exp(-max(pl,0.)*9.)*.10*uNeon+cj*uJk*.10/(1.+dot(dj,dj)*1.3);
  if(tr0<0.){ float y=w.y>5.?w.y-9.:1.-w.y, k=smoothstep(0.,.10,-tr0); vec3 fo=mix(uC*.9+uA*.05,vec3(.004,.003,.005),smoothstep(-.05,.55,y))*(.5+.8*fbm3(w*5.)); float so=pow(n(vec2(w.x*13.+w.y*3.,w.y*2.2)),5.)+.6*pow(n(vec2(w.x*5.-w.y*9.,w.y*3.+4.)),6.); fo+=mix(uA,vec3(1.),.4)*so*.5*exp(-y*3.2)*smoothstep(-.34,-.02,tr0); air=mix(air*.35,fo,k); }
  r=air;
  if(m>0.){
    float p2,v2,v3; distB(w+vec2(.02,0.),p2,v2); distB(w+vec2(0.,.02),p2,v3); vec2 g=vec2(v2-vi,v3-vi)/.02; float lg=length(g); g=lg>.2?g/lg:vec2(0.); // vers l'intérieur du mur
    float D=texture(uDi,w/uGS).r*8.; D=max(0.,max(dep-.1,D-.4));
    bool nat=uPat==1||uPat==2||uPat==4||(uPat>=8&&uPat!=11); float e=.02, dans=nat?1.:smoothstep(.44,.52,dep); float h0=haut(w), hx=haut(w+vec2(e,0.)), hy=haut(w+vec2(0.,e));
    vec3 al,em; float sp; mati(w,h0,al,em,sp); vec3 N=normalize(vec3(-(hx-h0)/e*.26*uRel,-(hy-h0)/e*.26*uRel,1.)); al*=.35+.75*clamp(h0,0.,1.);
    // encadrement sculpté qui suit exactement le bord du passage
    float t=dot(w,vec2(-g.y,g.x)); float pr=dep<.10?1.:dep<.16?-1.:dep>.40&&dep<.46?1.:dep>.46?-1.:0.; vec3 Nc=normalize(vec3(-g*pr*.95,1.)); vec2 q=vec2(abs(fract(t)-.5),abs(dep-.28)); float los=q.x*.8+q.y; float per=length(vec2(abs(abs(fract(t)-.5)-.5)+.0,dep-.28));
    vec3 ac=mix(uC*1.5,uA*.5,.42); vec3 ec=uA*(smoothstep(.095,.055,los)*(.40+.45*uBeat))+mix(uB,uA,.4)*smoothstep(.05,.02,per)*.55; if(los<.14&&los>.095) Nc=normalize(vec3(-g*sign(dep-.28)*-.8,1.));
    if(uPat==3){ float bo=length(vec2((fract(t*1.5)-.5)/1.5,dep-.28)); ec=mix(uB,uA,.4)*li(dep-.43,.02)*.3; if(bo<.075){ vec2 bd=vec2((fract(t*1.5)-.5)/1.5,dep-.28)/.075; Nc=normalize(vec3(bd.x*vec2(-g.y,g.x)+bd.y*g,.6)); ac=uA*.75; } }
    else if(uPat==5){ ec=mix(uB,uA,.5+.5*sin(t*.4))*(li(dep-.28,.055)*(.25+1.1*pow(max(0.,sin(t*1.1-uT*4.)),6.))*step(.07,abs(fract(t)-.5))); ac=mix(uC*1.4,uB*.18,.4); }
    if(nat){ float co=dep+(fbm3(w*3.5)-.5)*.16; float bi=smoothstep(.26,.04,co); N=normalize(N+vec3(-g*bi*1.5,0.)); al*=1.+.35*bi; }
    dans=max(dans,fra); if(fra>0.){ float cr=fra*smoothstep(.50,.02,dep); al=mix(al,mix(uC*1.6,vec3(.34,.31,.27),.6)*(.45+.9*fbm3(w*4.)),cr); em*=1.-cr; N=normalize(N+vec3(-g*cr*.9+(vec2(n(w*7.),n(w*7.+5.))-.5)*1.3*cr,0.)); }
    N=normalize(mix(Nc,N,dans)); al=mix(ac,al,dans); em=mix(ec,em*uMotif,dans); sp=mix(1.1,sp,dans);
    // neige posée sur tout ce qui regarde vers le haut
    if(uPat==9||uPat==10){ float ep=.15+.13*n(vec2(w.x*1.7,3.))+.05*n(vec2(w.x*7.,5.)); float ne=smoothstep(.02,-.02,dep-ep)*smoothstep(.45,.65,g.y); float gl=smoothstep(.06,0.,dep-.10-.28*pow(n(vec2(w.x*5.5,8.)),3.))*smoothstep(-.6,-.8,g.y); ne=max(ne,smoothstep(.60,.72,fbm3(w*vec2(1.1,1.7)+5.)-N.y*.18)*.75*step(uPat==10?0.:9.,1.)); al=mix(al,vec3(.78,.86,.96),ne); em*=1.-ne; N=normalize(mix(N,vec3(0.,-.55,.8)+vec3((n(w*9.)-.5)*.25,0.,0.),ne)); sp*=1.-.7*ne; em+=mix(uA,vec3(1.),.5)*gl*.16; al=mix(al,vec3(.7,.85,1.),gl*.6); em+=vec3(1.)*pow(n(w*31.),22.)*ne*1.5; }
    // ombre portée : on remonte vers l'astre dans le relief
    vec2 ls=normalize(uSol-w); float om=0.; if(uRel>0.){ for(int i=1;i<=3;i++){ float fi=float(i)*.11; om=max(om,haut(w+ls*fi)-h0-fi*1.1); } } om=(1.-.75*clamp(om*3.2,0.,1.)*dans); float ao=mix(1.,.45+.55*smoothstep(.05,.55,h0),dans);
    // lumières : soleil du décor, joueur, passage
    vec3 L=normalize(vec3(uSol-w,3.2)); float d2=dot(uSol-w,uSol-w); vec3 li1=mix(uA,vec3(1.),.15)*1.25/(1.+d2*.018);
    vec3 V=vec3(0.,0.,1.); vec3 co=om*(al*li1*max(dot(N,L),0.)*1.25+li1*pow(max(dot(N,normalize(L+V)),0.),40.)*sp*.45*(al+.10));
    co+=texture(uF,clamp(uv+vec2(N.x,-N.y)*vec2(.10,.22),.002,.998)).rgb*al*sp*.55*pow(1.-N.z*.6,2.); // reflet du décor sur les matières polies
    // lanternes nichées dans les murs : lumière chaude et vacillante
    vec2 lg2=w/vec2(8.5,4.5); vec2 li0=floor(lg2); vec4 lk=h4(li0+300.); vec2 lp=(li0+.5+(lk.xy-.5)*.45)*vec2(8.5,4.5); vec2 dl=lp-w; float va=.80+.20*n(vec2(uT*5.,lk.z*90.)); float dl2=dot(dl,dl); vec3 cl=mix(uA,uB,lk.w*.5)*va; float pres=step(lk.z,.75)*(uPat==1||uPat==6||uPat==8||uPat>=13?0.:1.)*uMotif*smoothstep(.45,.8,D+dep); co+=al*cl*(1.6/(1.+dl2*1.6))*(.35+.65*max(dot(N,normalize(vec3(dl,.7))),0.))*pres; em+=dans*pres*(cl*exp(-dl2*5.)*.42+mix(cl,vec3(1.),.22)*smoothstep(.20,.13,abs(dl.x)+abs(dl.y)*.55)*(.45+.4*step(0.,dl.x))); co*=ao;
    vec3 L2=normalize(vec3(dj,1.0)); vec3 li2=cj*1.7*uJk/(1.+dot(dj,dj)*.28); co+=al*li2*max(dot(N,L2),0.)+li2*pow(max(dot(N,normalize(L2+V)),0.),28.)*sp*.35*(al+.12);
    vec3 L3=normalize(vec3(-g,.55)); co+=al*mix(uB,uA,.5)*max(dot(N,L3),0.)*exp(-dep*2.2)*.8; co+=al*mix(uB,vec3(.5),.4)*.30;
    float fal=mix(.20,1.,exp(-D*.40)); vec3 mur=(co*1.55+em)*fal+(em*.55*step(dl2,1.5))*(1.-fal); mur=mix(c*.6,mur,uMur); if(!nat) mur*=1.-.45*li(dep-.49,.05);
    float mx=max(mur.r,max(mur.g,mur.b)); if(mx>.45) mur*=(.45+.33*(1.-exp(-(mx-.45)/.45)))/mx;
    float tr=smoothstep(.055+px,.02,dep); mur=mix(mur,mix(uA,vec3(1.),.10)*(1.02+.22*uBeat)*uNeon+uA*.06,tr*(1.-fra*.94));
    r=mix(air,mur,m);
  }
  // déchirure lumineuse entre deux mondes
  r+=mix(uA,vec3(1.),.35)*(.022/(dm+.022))*smoothstep(.9,0.,dm)*.75+uA*exp(-dm*2.6)*.10;
  o=vec4(r,1.-m);
}`;
// ---- obstacles en volume : lames, éclats, scies, pieux, ronces. La silhouette est EXACTEMENT la forme de collision ----
const DVS = `#version 300 es
precision highp float; layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec3 a2; uniform vec4 uV; out vec2 vL,vW; flat out vec4 vA,vB; flat out vec3 vH;
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vA=a0; vB=a1; vH=a2; vec2 c=a0.yz, h; int k=int(a0.x+.5);
  if(k==0) h=vec2(.72); else if(k==1) h=vec2(a1.x+.18); else if(k==2){ c.y+=a1.w*a1.y*.5; h=vec2(a1.x+.18,a1.y*.5+.18); } else if(k==4||k==6) h=abs(a1.zw)*a1.x+.28; else if(k==5) h=vec2(length(a1.xy)+.2); else h=vec2(.75);
  vL=q*h+(c-a0.yz); vW=c+q*h; gl_Position=vec4((vW.x-uV.x)/uV.z*2.-1.,1.-(vW.y-uV.y)/uV.w*2.,0.,1.); }`;
const DANGERS = `
in vec2 vL,vW; flat in vec4 vA,vB; flat in vec3 vH; uniform int uPat;
vec3 env(vec2 d){ return texture(uF,clamp(gl_FragCoord.xy/uRes+d*vec2(.09,-.15),.002,.998)).rgb; }
vec3 eclaire(vec3 al,vec3 N,float rug,float met,vec3 em){
  vec3 V=vec3(0.,0.,1.), o=al*mix(uB,vec3(.75),.55)*(.30-.16*N.y); float e=mix(120.,9.,rug), k=mix(1.1,.12,rug); vec3 sp=mix(vec3(1.),al*1.6,met*.75);
  vec3 L=normalize(vec3(-.45,-.75,.62)); o+=al*max(dot(N,L),0.)*.75+sp*pow(max(dot(N,normalize(L+V)),0.),e)*k*.8;
  vec2 ds=uSol-vW; L=normalize(vec3(ds,2.2)); vec3 cs=mix(uA,vec3(1.),.2)*1.3/(1.+dot(ds,ds)*.02); o+=cs*(al*max(dot(N,L),0.)+sp*pow(max(dot(N,normalize(L+V)),0.),e)*k);
  vec2 dj=uJ-vW; L=normalize(vec3(dj,.9)); vec3 cj=mix(uA,vec3(1.),.4)*1.5*uJk/(1.+dot(dj,dj)*.45); o+=cj*(al*max(dot(N,L),0.)+sp*pow(max(dot(N,normalize(L+V)),0.),e*.6)*k);
  float f=pow(1.-clamp(N.z,0.,1.),2.2); o+=env(N.xy*1.6)*(mix(.10,1.1,met)*mix(vec3(1.),al*1.8,met)*(1.-rug*.7)+f*.9); return o+em; }
// matière commune aux trois formes : u = travers (-1..1), y = le long (cases), s = graine
float id_(float q,float s){ return h4(vec2(floor(q*4.),floor(s*61.)+3.)).x; }
void roche(vec2 p,inout vec3 N,out vec3 al,out vec3 em){ float e=.02; float a=fbm(p*5.), b=fbm((p+vec2(e,0.))*5.), c=fbm((p+vec2(0.,e))*5.); N=normalize(N+vec3(-(b-a)/e*.16,-(c-a)/e*.16,0.)); vec2 id; vec2 v=voro(p*3.2+a*.8,id); float f=v.y-v.x; al=mix(vec3(.055,.045,.05),uC*1.4,.35)*(.5+1.3*a); em=mix(vH,vec3(1.,.95,.8),.25)*(exp(-f*26.)*1.1+exp(-f*7.)*.18)*(.55+.45*sin(uT*1.6+p.y*5.+vA.w*9.)); }
vec3 cristal(vec2 p,float u,float v,float s,inout vec3 N,float d){ // facettes allongées, matière transparente
  float b1=-.28+.35*(h4(vec2(s*97.,1.)).x-.5), b2=.34+.3*(h4(vec2(s*97.,2.)).x-.5); float pl=.62+.22*h4(vec2(s*97.,3.)).x; float uu=u+(v-.5)*.12; vec3 F; float t;
  if(v>pl+.12*abs(u)) { F=vec3(uu*.35,.75,.62); t=.45; } else if(uu<b1){ F=vec3(-.78,-.12,.6); t=.72; } else if(uu<b2){ F=vec3(.12,-.28,.95); t=1.; } else { F=vec3(.80,.05,.55); t=.34; }
  N=normalize(F+vec3(0.,0.,.05)); float ar=min(min(abs(uu-b1),abs(uu-b2))*.35*v,abs(v-pl-.12*abs(u))*.6);
  vec3 tr=env(N.xy*2.4+vec2(.15,0.))*1.5; vec3 c=mix(tr*mix(vec3(1.),vH*1.3,.55),vH*(.20+.62*t),.58); c*=.72+.5*t; c+=vH*.30*exp(-v*2.2)+mix(vH,vec3(1.),.6)*li(ar,.014)*.28; c+=vec3(1.)*pow(n(p*9.+s*50.),9.)*.5; return c; }
void main(){
  int k=int(vA.x+.5); float s=vA.w, px=uV.w/uRes.y; vec3 c=vec3(0.),N=vec3(0.,0.,1.),al,em=vec3(0.); float d=-1.,ha=.0; vec3 ch=mix(vH,vec3(1.),.22);
  int g = (uPat==11||uPat==13)?11 : uPat==14?7 : uPat==12?4 : (uPat==1)?1 : (uPat==2||uPat==9||uPat==10)?2 : uPat;
  if(k==0){ // ---- pique ----
    float an=vB.x*1.5707963; vec2 l=rot(an)*vL; l=vec2(l.x,l.y); float v=(l.y+.45)/.9, u=l.x/max(.425*v,.01); d=min(.45-l.y,((l.y+.45)*.425-abs(l.x)*.9)/.99533); vec2 p=l+s*31.;
    float a=smoothstep(-px*.7,px*.7,d); vec3 halo=vH*exp(-max(-d,0.)*13.)*.16*(1.-a);
    if(a>0.){ float sg=l.x<0.?-1.:1.;
      if(g==1){ N=normalize(vec3(u*.75,-.25,.75)); roche(p,N,al,em); em+=mix(vH,vec3(1.,.95,.8),.3)*exp(-v*5.)*1.0; }
      else if(g==2){ c=cristal(p,u,v,s,N,d); c+=pow(max(dot(N,normalize(vec3(-.3,-.6,.75))),0.),26.)*.75; }
      else if(g==3){ // aiguille tournée : laiton et émail
        float y=l.y+.45; float go=li(y-.30,.012)+li(y-.62,.012)+li(y-.66,.012); float bague=smoothstep(.01,.0,abs(y-.64)-.02); float bros=n(vec2(l.x*30.,y*120.+s*9.)); N=normalize(vec3(u*.94,-.18,sqrt(max(.05,1.-u*u*.88)))); al=mix(vec3(.34,.35,.38),vec3(.78,.58,.30),smoothstep(.28,.32,y))*(.8+.35*bros); al=mix(al,vH*.75,bague); al*=1.-.6*go; em=vH*(exp(-y*7.)*1.1+bague*.30); }
      else if(g==11){ // croc d'ivoire serti dans la pierre, venin à la pointe
        float y=l.y+.45; float st=n(vec2(u*9.+s*40.,y*3.))*.6+n(vec2(u*24.,y*7.+s*9.))*.4; float fe=smoothstep(.06,.0,abs(u-.35*sin(y*7.+s*30.)*.6)-.01)*smoothstep(.35,.7,y)*step(.5,id_(s,s)); N=normalize(vec3(u*.92,-.12,sqrt(max(.05,1.-u*u*.85)))); al=mix(vec3(.90,.84,.68),vec3(.46,.31,.15),smoothstep(.30,.86,y+.18*(st-.5)))*(.66+.5*st)*(1.-.5*fe); al*=.72+.28*smoothstep(1.,.55,abs(u)); em=uA*exp(-y*9.)*.55+vH*exp(-y*14.)*.5;
        if(v>.86){ float q=(v-.86)/.14; N=normalize(vec3(u*.35,(q-.5)*1.6,.7)); al=mix(uA,vec3(.80,.58,.28),.6)*.55*(.7+.5*n(p*20.)); al*=mix(1.,.45,li(fract(l.x*7.)-.5,.12)); em=vec3(0.); } }
      else if(g==4){ // éclat d'obsidienne, fractures courbes
        float q=fbm3(p*2.6); vec2 id; vec2 vo=voro(p*vec2(3.4,2.1),id); vec4 h=h4(id+7.); N=normalize(vec3((h.xy-.5)*1.5+vec2(u*.45,-.15)+vec2(sin(vo.x*16.),cos(vo.x*16.))*.10,.8)); al=mix(vec3(.05,.05,.09),vH*.34,h.z*.75); em=vH*(li(vo.y-vo.x,.07)*.55+exp(-v*6.)*.5)*(.7+.3*sin(uT*2.+s*40.)); }
      else if(g==5){ // pointe énergétique
        N=normalize(vec3(sg*.62,-.32,.72)); float bo=smoothstep(.055,.075,d); al=mix(vec3(.16,.17,.24),vec3(.06,.07,.12),bo); float che=fract(v*1.1-uT*.45); float ci=li(abs(l.x)-.10*v-.02,.014)*step(.22,v)+li(v-.80,.02)*step(abs(u),.55); al=mix(al,vec3(.20,.21,.30),bo); em=vH*bo*(ci*(.35+1.1*exp(-che*4.))+exp(-dot(vec2(u*.8,(v-.62)*3.),vec2(u*.8,(v-.62)*3.))*9.)*(.35+.3*uBeat)+exp(-v*6.)*.5); }
      else if(g==6){ // éclat de verre coloré serti de plomb
        float q=u*.5+.5+.05*sin(v*3.+s*20.), f=q*4.; float id=floor(f)+floor(v*2.2+id_(q,s))*5.; vec4 h=h4(vec2(id,s*61.)); float lead=min(min(fract(f),1.-fract(f))*v*.22,abs(fract(v*2.2+id_(q,s))-.5)*.0+.2); N=normalize(vec3((h.x-.5)*.9+u*.25,(h.y-.5)*.7-.1,.85)); vec3 t=mix(vH,h.z<.5?uA:vec3(1.,.45,.12),.35*h.w); c=env(N.xy*2.2)*t*2.+t*(.28+.42*h.x); c+=pow(max(dot(N,normalize(vec3(-.35,-.6,.7))),0.),30.)*.9; c=mix(vec3(.05,.045,.055)+.12*max(0.,-N.y),c,smoothstep(.012,.022,lead)); }
      else if(g==8){ // épine d'oursin / corail
        float ri=.5+.5*sin(l.y*52.+sin(l.x*9.)*1.2+s*9.); N=normalize(vec3(u*.85,-.2+ri*.18,sqrt(max(.06,1.-u*u*.8)))); al=mix(vH*vec3(.42,.26,.34),mix(vH,vec3(1.),.45),pow(1.-v,.9)); al*=.66+.34*ri; em=vH*exp(-v*3.6)*.75+vH*.20*(1.-abs(u)); }
      else { // lame forgée : arête, gorge lumineuse, collerette d'or
        float gor=smoothstep(.035,.02,abs(l.x))*smoothstep(.16,.30,v)*smoothstep(.86,.78,v); float bi=smoothstep(.075,.06,d); N=normalize(vec3(sg*mix(.42,.95,bi),mix(-.12,-.35,bi),.72)); float br=n(vec2(l.x*26.,l.y*150.+s*40.)); al=mix(vec3(.40,.39,.45),vH*.70,.34)*(.45+.5*br+.55*bi); em=mix(vH,vec3(1.,.9,.75),.35)*gor*(.85+.35*sin(uT*2.2+l.y*9.)); al*=1.-gor*.7;
        if(v>.865){ float q=(v-.865)/.135; N=normalize(vec3(u*.4,(q-.5)*1.5,.7)); al=mix(uA,vec3(.9,.7,.4),.4)*vec3(.80,.66,.46); float pe=length(vec2(fract(l.x*9.)-.5,(q-.5)*1.1)); if(pe<.36){ N=normalize(vec3((fract(l.x*9.)-.5)*2.,(q-.5)*2.2,.55)); al*=1.25; } em=vec3(0.); } }
      N.xy=N.xy*rot(an);
      if(g!=2&&g!=6){ float rug=(g==1)?.85:(g==8)?.45:(g==4)?.04:.22, met=(g==3||g==5||g==0||g==7)?.85:(g==4)?.5:.05; c=eclaire(al,N,rug,met,em); }
      c*=mix(.55,1.,smoothstep(1.02,.62,v)); c+=ch*smoothstep(.030+px*.6,.004,d)*.62; }
    ha=a; o=vec4(min(c,vec3(1.5))*a+halo,a); }
  else if(k==1){ // ---- scie ----
    float R=vB.x, r=length(vL)/R, a=atan(vL.y,vL.x), sp=uT*5.5*(s<.5?1.:-1.)*min(1.3,.55/R); d=(1.-r)*R; float al1=smoothstep(-px*.7,px*.7,d); vec3 halo=vH*exp(-max(-d,0.)*10.)*.22*(1.-al1);
    if(al1>0.){ vec2 q=rot(sp)*vL/R; float b=atan(q.y,q.x);
      if(g==1){ N=normalize(vec3(vL/R,sqrt(max(.02,1.-r*r)))); vec2 sph=q*(1.+.55*r*r)*1.15*R*1.6+s*40.; roche(sph,N,al,em); c=eclaire(al,N,.8,.05,em*1.35); c+=vH*pow(r,7.)*.55; }
      else if(g==2){ float f=fract(b/TAU*8.)-.5; float id=floor(b/TAU*8.); float ha2=floor((b/TAU*8.)*2.); float h=h4(vec2(ha2,s*50.)).x; float cr=r>.52+.22*abs(f)*2.?1.:0.; N=normalize(vec3(vL/R*(cr>.5?.95:.35)+vec2(cos(b-sp+f),sin(b-sp+f))*sign(f)*.35,.75)); vec3 tr=env(N.xy*2.4)*1.5; c=mix(tr*mix(vec3(1.),vH*1.3,.5),vH*(.28+.6*h),.55); c+=mix(vH,vec3(1.),.6)*(li(abs(f)*r*.8,.03)+li((.5-abs(f))*r*.8,.03)+li(r-.52-.22*abs(f)*2.,.03))*.5; c+=pow(max(dot(N,normalize(vec3(-.35,-.6,.7))),0.),24.)*.9+vec3(1.)*exp(-r*9.)*.35; }
      else if(g==44){ float lr=log(max(r,.02)); float spi=fbm(vec2(cos(b-lr*3.2),sin(b-lr*3.2))*2.3+lr*2.); float fi=n(vec2(r*30.,(b-lr*3.)*2.)); c=mix(vH,vec3(1.,.92,.95),pow(spi,2.5)*1.4)*(pow(spi,2.)*2.4+.25*fi)*smoothstep(.22,.42,r); c=mix(vec3(.01,.005,.015),c,smoothstep(.24,.36,r)); c+=vec3(1.,.95,.95)*li(r-.31,.035)*.9; c+=vH*pow(r,6.)*.7; }
      else if(g==8){ N=normalize(vec3(vL/R,sqrt(max(.02,1.-r*r)))); vec2 id; vec2 vo=voro(q*(1.+.5*r*r)*4.2+s*30.,id); float bo=smoothstep(.42,.1,vo.x); N=normalize(N+vec3(0.,0.,bo*.4)); al=mix(vH*.28,mix(vH,vec3(1.),.35),bo*bo); c=eclaire(al,N,.35,.05,vH*bo*bo*bo*.55); }
      else { // lame circulaire en acier : dents affûtées, ouïes de refroidissement, reflets brossés fixes
        float nd=floor(R*26.+8.); float f=fract(b/TAU*nd); float bt=1.-.17*f; float cor=smoothstep(bt+.012,bt-.012,r); float ou=smoothstep(.09,.06,abs(fract((b+r*1.5)/TAU*5.)-.5))*smoothstep(.46,.52,r)*smoothstep(.76,.70,r);
        float bros=n(vec2(r*70.+s*20.,3.))*.6+n(vec2(r*150.,b*2.5))*.4; float re=pow(abs(cos(a-.75)),16.)+.75*pow(abs(cos(a-2.5)),26.)+.35*pow(abs(cos(a-1.6)),40.); vec3 ac=mix(uPat==4?vec3(.26,.27,.36):vec3(.52,.54,.60),(uPat==3||uPat==7||uPat==14)?vec3(.85,.64,.34):uA*.7,.35);
        c=ac*(.16+.16*bros+re*(.75+.5*bros))+env(vL/R*.8)*.40; float aff=smoothstep(.78,.83,r)*cor; c=mix(c,ac*(.35+1.1*re)+mix(vec3(.5),vH,.5)*.35,aff*.7); c*=1.-.6*li(r-.79,.02);
        c=mix(c,vH*.10+vec3(.012),ou*(.94)); c*=1.-.35*smoothstep(.12,.09,abs(fract((b+r*1.5)/TAU*5.)-.5))*smoothstep(.43,.5,r)*smoothstep(.79,.72,r)*(1.-ou);
        float mo=smoothstep(.36,.345,r); vec3 Nm=normalize(vec3(vL/R*(r>.27?2.6:.5),.8)); c=mix(c,eclaire(vec3(.17,.17,.20),Nm,.3,.8,vec3(0.)),mo); vec2 hx=abs(q); float he=max(hx.x,hx.x*.5+hx.y*.866); c=mix(c,eclaire(ac*.8,normalize(vec3(q*1.5,.9)),.25,.85,vec3(0.)),smoothstep(.165,.15,he)); c*=1.-.6*li(he-.165,.02);
        c+=mix(vH,vec3(1.,.8,.5),.25)*smoothstep(.70,1.,r)*cor*.42; c=mix(mix(vH*.62,vec3(.03),.35)+vH*.35*f,c,cor); }
      c+=ch*smoothstep(.034+px*.6,.004,d)*.60; }
    o=vec4(min(c,vec3(1.5))*al1+halo,al1); }
  else if(k==2){ // ---- pieu ----
    float W=vB.x, tp=vB.z; vec2 l=vec2(vL.x,vL.y*vB.w); float hw=W*min(1.,l.y/tp); float u=l.x/max(hw,.01); d=l.y<tp?((l.y)*W-abs(l.x)*tp)/length(vec2(W,tp)):W-abs(l.x); d=min(d,vB.y-l.y); float a=smoothstep(-px*.7,px*.7,d); vec3 halo=vH*exp(-max(-d,0.)*10.)*.20*(1.-a)*step(0.,l.y+.3);
    if(a>0.){ vec2 p=l+s*31.; float sy=vB.w;
      if(g==1){ N=normalize(vec3(u*.85,0.,sqrt(max(.05,1.-u*u*.85)))); roche(p,N,al,em); em+=mix(vH,vec3(1.,.95,.8),.3)*exp(-l.y*2.2)*.9; c=eclaire(al,N,.85,.05,em); }
      else if(g==2){ c=cristal(p,u,fract(l.y*.42+.12*s)*.6+.08,s+floor(l.y*.42+.12*s)*.13,N,d)+vH*exp(-l.y*1.6)*.35; }
      else { bool pt=l.y<tp+.05; float y=l.y-tp; float an3=mod(y,1.6); bool ba=!pt&&an3<.34; float fl=cos(asin(clamp(u,-1.,1.))*9.); N=normalize(vec3(u*.95+(pt||ba?0.:sin(asin(clamp(u,-1.,1.))*9.)*.45),0.,sqrt(max(.04,1.-u*u*.9))));
        if(pt){ N=normalize(vec3(sign(l.x)*.62,-.35*sy,.7)); al=mix(vec3(.45,.45,.5),vH*.8,.45); em=vH*exp(-l.y*3.)*.5; }
        else if(ba){ N=normalize(vec3(N.x,(an3-.17)*3.,N.z)); al=mix(uA,vec3(.9,.7,.4),.35)*.72; float go=length(vec2(u*.75,(an3-.17)*3.4)); em=vH*smoothstep(.42,.30,go)*(.8+.3*uBeat); if(go<.5&&go>.42) al*=.35; }
        else { al=mix(mix(vec3(.16),uC*2.2,.5),vH*.35,.30)*(.75+.25*fl); em=vH*.5*li(u,.10)*pow(max(0.,sin(y*2.4-uT*3.)),6.); }
        c=eclaire(al,N,pt?.18:.35,.7,em); }
      c+=ch*smoothstep(.034+px*.6,.004,d)*.60; }
    o=vec4(min(c,vec3(1.5))*a+halo,a); }
  else if(k==4||k==5||k==6){ // ---- pièges du temple : hélice, hache de pendule, tige ----
    vec2 ax=vB.zw; vec2 l; float rug=.22; vec3 Nl=vec3(0.,0.,1.);
    if(k==5){ l=vec2(vL.x*ax.x+vL.y*ax.y,-vL.x*ax.y+vL.y*ax.x); float r=length(l/vB.xy), g0=length(l/(vB.xy*vB.xy)); d=min(l.y,r>.01?(1.-r)*r/max(g0,.01):vB.y); }
    else { l=vec2(dot(vL,ax),dot(vL,vec2(-ax.y,ax.x))); if(k==6) d=min(vB.x-abs(l.x),vB.y-abs(l.y)); else { float tp=vB.y*2.; d=min(vB.y-abs(l.y),((vB.x-abs(l.x))*vB.y-abs(l.y)*tp)/length(vec2(vB.y,tp))); } }
    float a=smoothstep(-px*.7,px*.7,d); vec3 halo=vH*exp(-max(-d,0.)*11.)*.20*(1.-a)*(k==6?0.:1.);
    if(a>0.){
      if(k==5){ float r=length(l/vB.xy), b=atan(l.y,l.x); float br=n(vec2(b*60.+s*20.,r*5.))*.6+n(vec2(b*140.,r*9.))*.4; float fil=smoothstep(.17,.145,d)*step(.02,l.y); Nl=normalize(vec3(l.x*.5,.1,.9)); if(fil>0.) Nl=normalize(vec3(mix(Nl.xy,l/length(l)*.9,fil),.75)); al=mix(vec3(.20,.20,.23),vec3(.58,.60,.64),fil)*(.6+.55*br); float gr=li(r-.62,.035)+li(abs(abs(b-1.5708)-.5)*r,.03)*step(.2,r)*step(r,.6)+li(length(l-vec2(0.,vB.y*.36))-.13,.022); al=mix(al,mix(uA,vec3(.9,.66,.3),.5)*.8,clamp(gr,0.,1.)); em=vH*gr*.30*(.6+.4*uBeat)+vH*smoothstep(.05,.0,d)*fil*.5; float bo=smoothstep(.13,.10,l.y); al=mix(al,mix(uA,vec3(.8,.58,.28),.6)*.6,bo); rug=.16; }
      else if(k==6){ float ch=fract(l.x*3.2); float u2=l.y/vB.y; Nl=normalize(vec3((ch-.5)*.8,u2*.9,.6)); al=vec3(.34,.31,.28)*(.35+.65*smoothstep(0.,.18,min(ch,1.-ch))); }
      else if(g==7){ // l'Enfer : fer noir forgé à deux pointes, arête vive, veine de braise qui palpite, bagues rivetées
        float u2=l.y/vB.y, ax2=abs(l.x), bout=smoothstep(vB.x-vB.y*2.6,vB.x-vB.y*.3,ax2); float sy2=l.y>=0.?1.:-1.;
        Nl=normalize(vec3(sign(l.x)*.30*bout,sy2*.70*smoothstep(.0,.35,abs(u2)),.70)); float br=n(vec2(l.x*16.,l.y*70.+s*20.))*.6+n(vec2(l.x*41.,l.y*9.))*.4;
        al=mix(vec3(.070,.055,.052),vec3(.17,.13,.12),smoothstep(.2,-.9,u2))*(.70+.55*br);
        float bg=step(abs(ax2-vB.x*.42),.035)*step(ax2,vB.x-vB.y*2.); al=mix(al,vec3(.34,.27,.23),bg*.85); if(bg>0.) Nl=normalize(vec3(0.,u2*.8,.6));
        float ve=li(l.y-.30*vB.y*sin(l.x*9.+s*7.),.012)*step(ax2,vB.x-vB.y*1.8)*(1.-bg);
        em=vH*ve*(.75+.45*sin(uT*4.+l.x*5.))+vH*smoothstep(.03,.0,d)*.55*bout+vec3(1.,.55,.18)*smoothstep(.016,.0,abs(abs(l.y)-vB.y*.92))*.12; rug=.24; }
      else { float u2=l.y/vB.y; float bi=smoothstep(.02,.05,abs(l.y)); Nl=normalize(vec3(sign(l.x)*.12,sign(l.y)*.62*bi,.75)); float br=n(vec2(l.x*9.,l.y*120.+s*20.)); al=mix(vec3(.48,.48,.52),vec3(.78,.60,.30),smoothstep(.9,.5,abs(l.x)))*(.6+.5*br); float gr=li(fract(l.x*2.2+.5*sign(l.y)*u2*.2)-.5,.10)*step(abs(l.x),vB.x-.45); al*=1.-.55*gr; em=vH*li(l.y,.018)*(.5+.7*pow(max(0.,sin(abs(l.x)*5.-uT*5.)),4.)); rug=.18; }
      vec3 Nw; if(k==5) Nw=vec3(Nl.x*ax.x-Nl.y*ax.y,Nl.x*ax.y+Nl.y*ax.x,Nl.z); else Nw=vec3(Nl.x*ax+Nl.y*vec2(-ax.y,ax.x),Nl.z);
      c=eclaire(al,Nw,rug,.85,em); c+=ch*smoothstep(.032+px*.6,.004,d)*(k==6?.18:.60); }
    o=vec4(min(c,vec3(1.5))*a+halo,a); }
  else { // ---- ronces d'une pente mortelle ----
    vec2 no=vB.xy, ta=vec2(-no.y,no.x); vec2 l=vec2(dot(vL,ta),dot(vL,no)); float t=(l.x+.70711)/1.41421*5., f=fract(t), q=1.-abs(f*2.-1.); d=min((.1125*q-l.y)*.78,l.y+.10); if(t<0.||t>5.) d=-1.; float a=smoothstep(-px*.7,px*.7,d); vec3 halo=d>-.9?vH*exp(-max(-d,0.)*14.)*.14*(1.-a)*step(0.,l.y):vec3(0.);
    if(a>0.){ N=normalize(vec3(ta*(f<.5?-.7:.7)+no*.35,.65)); if(l.y<0.) N=normalize(vec3(-no*.5,.8)); if(g==1) roche(vW,N,al,em); else al=mix(vec3(.35,.34,.38),vH*.85,.62)*(.7+.5*n(vW*22.)); em+=vH*smoothstep(0.,.11,l.y)*.55; c=eclaire(al,N,.3,.6,em); c+=ch*smoothstep(.026+px*.6,.004,d)*.55; }
    o=vec4(min(c,vec3(1.5))*a+halo,a); }
  if(k!=3&&uCache>.5){ float pl,vi; dist(vW,pl,vi); o*=1.-smoothstep(-px*.75,px*.75,max(vi,0.)-max(pl,0.)); } // ils sortent de derrière les murs
  if(couture(vW)<-50.) discard;
}`;
// ---- SERPENT GÉANT : corps en ruban (écailles imbriquées, dessins de python), tête articulée. Silhouette = collision ----
const VSER = `#version 300 es
precision highp float; layout(location=0) in vec4 a0; layout(location=1) in vec3 a1; uniform vec4 uV; out vec2 vW; out vec2 vQ; out vec2 vD; out float vR;
void main(){ vW=a0.xy; vQ=a0.zw; vD=a1.xy; vR=a1.z; gl_Position=vec4((vW.x-uV.x)/uV.z*2.-1.,1.-(vW.y-uV.y)/uV.w*2.,0.,1.); }`;
const SERPENT = `
in vec2 vW,vQ,vD; in float vR; uniform vec3 vH; uniform float uCache,uTe; uniform vec4 uTt,uTp;
//LUM
vec3 peau(vec2 g,out vec2 pe,out float ht){ // g : le long / autour, en écailles
  vec2 a=vec2(g.x+g.y,g.x-g.y), f=fract(a), id=floor(a); ht=min(min(f.x,f.y),min(1.-f.x,1.-f.y)*1.6); vec2 ce=id+.5; vec2 gc=vec2(ce.x+ce.y,ce.x-ce.y)*.5; vec4 h=h4(id+200.);
  float S=gc.x*.118, T=gc.y/5.4; // dessin calculé au centre de chaque écaille
  float x=abs(fract(S)-.5)*2., y=abs(T-.42)*1.25; float di=x*.95+y-.62+.10*(h.x-.5); float x2=abs(fract(S+.5)-.5)*2.; float d2=x2*1.1+abs(T+.28)*2.6-.55+.10*(h.y-.5);
  vec3 noir=mix(vec3(.030,.030,.022),uC*.5,.25), dore=mix(vec3(.80,.56,.17),uA*.8,.22), brun=mix(vec3(.30,.215,.085),uB*.55,.24), olive=mix(vec3(.46,.40,.16),uB*.7,.26);
  vec3 c=mix(olive,brun,smoothstep(-.25,.75,T)); c=mix(c,dore,smoothstep(.20,.12,abs(di-.13))); c=mix(c,noir,smoothstep(.06,.0,di)); c=mix(c,brun*1.25,smoothstep(-.22,-.32,di)); c=mix(c,noir,smoothstep(.05,-.02,d2)); c=mix(c,vec3(.86,.76,.50),smoothstep(-.18,-.26,d2)*.85);
  c*=.80+.40*h.z; pe=f-.5; pe=vec2(pe.x+pe.y,pe.x-pe.y); return c; }
void fini(vec3 c,float a,float omb){ float pl=1.,vi=0.; if(uCache>.5){ dist(vW,pl,vi); c*=.42+.58*smoothstep(.0,.55,pl); } vec4 s=vec4(min(c,vec3(1.35))*a,a+(1.-a)*omb); if(uCache>.5){ float px=uV.w/uRes.y; s*=1.-smoothstep(-px*.75,px*.75,max(vi,0.)-max(pl,0.)); } o=s; }
const float TX[11]=float[11](-0.35,0.0,0.3,0.6,0.9,1.2,1.5,1.8,2.05,2.25,2.36);
const float TH[11]=float[11](0.74,0.77,0.85,0.94,0.97,1.0,0.84,0.68,0.56,0.42,0.16);
const float TB[11]=float[11](-0.1,-0.11,-0.13,-0.14,-0.11,-0.07,-0.09,-0.14,-0.14,-0.09,0.02);
const float LX[10]=float[10](-0.35,0.0,0.3,0.6,0.9,1.2,1.5,1.8,2.0,2.15);
const float LH[10]=float[10](-0.1,-0.11,-0.13,-0.14,-0.11,-0.07,-0.09,-0.14,-0.14,-0.16);
const float LB[10]=float[10](-0.74,-0.76,-0.75,-0.67,-0.59,-0.52,-0.46,-0.4,-0.33,-0.22);
float tri(vec2 p,vec2 a,vec2 b,vec2 c){ float s=sign((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)); vec2 e=b-a,f=c-b,g=a-c; return min(min(s*(e.x*(p.y-a.y)-e.y*(p.x-a.x))/length(e),s*(f.x*(p.y-b.y)-f.y*(p.x-b.x))/length(f)),s*(g.x*(p.y-c.y)-g.y*(p.x-c.x))/length(g)); }
vec2 gU,gL; vec2 macho(vec2 p){ vec2 d=p-vec2(.22,-.11); float c=cos(uTp.y),s=sin(uTp.y); return vec2(d.x*c-d.y*s,d.x*s+d.y*c)+vec2(.22,-.11); }
float dHaut(vec2 p){ float H=0.,B=0.,k=1.; for(int i=0;i<10;i++) if(p.x>=TX[i]&&p.x<=TX[i+1]){ float t=(p.x-TX[i])/(TX[i+1]-TX[i]); H=mix(TH[i],TH[i+1],t); B=mix(TB[i],TB[i+1],t); float g=(TH[i+1]-TH[i])/(TX[i+1]-TX[i]); k=1./sqrt(1.+g*g); } gU=vec2(H,B); if(p.x<TX[0]||p.x>TX[10]) return -max(TX[0]-p.x,p.x-TX[10])-.001; return min(min((H-p.y)*k,p.y-B),TX[10]-p.x); }
float dBas(vec2 p){ float H=0.,B=0.; for(int i=0;i<9;i++) if(p.x>=LX[i]&&p.x<=LX[i+1]){ float t=(p.x-LX[i])/(LX[i+1]-LX[i]); H=mix(LH[i],LH[i+1],t); B=mix(LB[i],LB[i+1],t); } gL=vec2(H,B); if(p.x<LX[0]||p.x>LX[9]) return -max(LX[0]-p.x,p.x-LX[9])-.001; return min(min(H-p.y,(p.y-B)*.96),LX[9]-p.x); }
// volume de la tête : bombé, arcade au-dessus de l'œil, joues, museau
float bosse(float d,float w){ float t=1.-clamp(d/w,0.,1.); return sqrt(max(0.,1.-t*t))*w; }
const vec2 OEIL=vec2(1.20,.50), NAR=vec2(2.08,.27);
float relH(vec2 p){ float d=dHaut(p); float h=bosse(d,.42)*.95; vec2 e=p-OEIL; vec2 b=(e-vec2(-.02,.23))*vec2(2.2,6.5); h+=.17*exp(-dot(b,b)); h-=.16*exp(-dot(e,e)*26.); vec2 j=(p-vec2(.42,.30))*vec2(1.7,2.6); h+=.16*exp(-dot(j,j)); h-=.10*smoothstep(.055,.02,length((p-NAR)*vec2(1.,1.5))); h-=.05*smoothstep(.035,.0,abs(p.y-gU.y-.175))*smoothstep(.35,.6,p.x); return h; }
float relB(vec2 p){ return bosse(dBas(p),.30)*.95; }
vec3 corps(float s,float v,vec2 nd){ vec3 em=vec3(0.),c,al,N; float ht; vec2 pe,nl,ta=vec2(-nd.y,nd.x); v=clamp(v,-.999,.999); float av=abs(v), th=asin(v)/1.5708;
    float ven=smoothstep(-.52,-.60,th); al=peau(vec2(s*5.2,th*5.4),pe,ht); nl=vec2(pe.x*.75,pe.y*.45); float car=exp(-abs(pe.y)*18.)*smoothstep(.5,.0,abs(pe.x)); float cr=smoothstep(.0,.16,ht);
    if(ven>0.){ float f=fract(s*2.4); vec3 vb=mix(vec3(.80,.72,.50),uA*.7,.18)*(.72+.3*n(vec2(floor(s*2.4)*3.,7.))); vb=mix(vb,vec3(.07,.06,.04),step(.62,h4(vec2(floor(s*2.4),9.)).x)*smoothstep(-.60,-.75,th)*.75); al=mix(al,vb,ven); nl=mix(nl,vec2((f-.5)*.9,0.),ven); cr=mix(cr,smoothstep(0.,.12,f)*smoothstep(1.,.95,f),ven); car*=1.-ven; }
    float mus=.10*sin(s*2.3+uT*2.6)*cos(th*2.); N=normalize(vec3(nd*(v+nl.y*.42)+ta*(nl.x*.55+mus),sqrt(1.-v*v)+.10)); al*=.30+.80*cr; al+=al*car*.45;
    // reflet irisé de l'écaille et lumière rasante sur le bord
    float ir=dot(N.xy,vec2(.7,-.7)); vec3 iri=.5+.5*cos(6.283*(ir*1.2+s*.06+vec3(0.,.33,.67))); c=eclaire(al,N,.34,.06,em); c+=iri*pow(1.-N.z,1.6)*.085*cr; c+=mix(uA,vec3(1.),.25)*pow(av,9.)*.22*(.5+.5*cr); c*=.55+.45*smoothstep(-1.,.1,v); return c*mix(.80,1.,smoothstep(-.2,1.5,s)); }
void main(){
  float px=uV.w/uRes.y; vec3 em=vec3(0.),c,al;
  if(uTe<.5){ // ---- corps ----
    float v=vQ.y, av=abs(v), dw=(1.-av)*vR, a=smoothstep(-px*.7,px*.7,dw); float om=.50*smoothstep(1.+.26/vR,1.,av);
    if(a<=0.){ fini(vec3(0.),0.,om); return; }
    c=corps(vQ.x,v,normalize(vD));
    c+=mix(vH,vec3(1.),.2)*smoothstep(.030+px*.6,.004,dw)*.30; fini(c,a,om); return; }
  // ---- tête ----
  float R=uTp.x, sg=uTp.z; vec2 t=uTt.zw, dos=vec2(t.y,-t.x)*sg, rel=(vW-uTt.xy)/R; vec2 p=vec2(dot(rel,t),dot(rel,dos)), q=macho(p); float pr=px/R; float oy=clamp(uTp.y/.5,0.,1.);
  float dh=dHaut(p), db=dBas(q); vec2 gu=gU,gl=gL; float ca=cos(uTp.y), sa=sin(uTp.y); vec2 A=vec2(.22,-.11),B=vec2(.95,-.105),bd=B-A; vec2 Cq=A+vec2(bd.x*ca+bd.y*sa,-bd.x*sa+bd.y*ca);
  float dj=uTp.y>.02?tri(p,A,B,Cq):-1.; float dc=-9.; float kc=0.; for(int i=0;i<2;i++){ float k=float(i)*.15; float z=tri(p,vec2(1.70-k,-.11),vec2(1.90-k,-.13),vec2(1.62-k,-.13-.62*oy)); if(z>dc){ dc=z; kc=k; } }
  float D=max(max(dh,db),max(dj,dc)); if(p.x>TX[0]&&p.x<.30&&q.x>LX[0]) D=max(D,min(gu.x-p.y,q.y-gl.y)); /* la bouche s'arrête à la joue : derrière, une seule peau */
  float a=smoothstep(-pr*.7,pr*.7,D); float nuq=smoothstep(TX[0],-.08,p.x);
  if(uCache<.5&&a<=0.){ // langue fourchue qui goûte l'air
    float ex=pow(max(0.,sin(uT*1.7+uTp.w*9.)),5.), lg=.95*ex; vec2 w=p-vec2(2.22,-.07); if(ex>.02&&w.x>0.&&w.x<lg){ float y=w.y-.10*w.x*sin(w.x*6.-uT*24.), fo=max(0.,w.x-lg*.62); float dl=mix(.040,.016,w.x/lg)-abs(abs(y)-fo*.42*(1.-.0*fo)); float al2=smoothstep(-pr*.7,pr*.7,dl); if(al2>0.){ fini(mix(vec3(.10,.012,.02),vec3(.46,.05,.08),smoothstep(0.,.035,dl)),al2,0.); return; } } } vec2 oe=(p-vec2(.85,.0))/vec2(1.45,1.10); float om=.40*smoothstep(1.,.62,length(oe))*smoothstep(-.1,.6,p.x); if(a<=0.){ fini(vec3(0.),0.,om); return; }
  vec3 gen=mix(vec3(.62,.17,.16),vH*.5,.18); float e=.012; vec3 N=vec3(0.,0.,1.); float rug=.34;
  if(dc>0.&&p.y<-.12){ // crochets : ivoire, pointe humide de venin
    float u=clamp((p.x-(1.76-kc)-(p.y+.12)*.22)*8.,-1.,1.); N=normalize(vec3(u,.2,.7)); al=mix(vec3(.93,.88,.74),vec3(.55,.40,.22),smoothstep(-.30,-.12,p.y)*.6); em=uA*.45*smoothstep(-.45,-.75,p.y/max(oy,.2)); rug=.12; }
  else if(dh>0.){
    float h0=relH(p); vec2 g=vec2(relH(p+vec2(e,0.))-h0,relH(p+vec2(0.,e))-h0)/e; float taille=mix(6.2,3.4,smoothstep(.7,1.5,p.x)); vec2 id; vec2 vo=voro(p*taille*vec2(.85,1.15)+3.,id); float bo=vo.y-vo.x; vec4 k=h4(id+60.); vec2 pe; float hh; vec3 co=peau(vec2(-p.x*5.2,p.y*4.6+.6),pe,hh);
    vec3 tt=mix(mix(vec3(.40,.33,.12),uB*.6,.24),mix(vec3(.75,.54,.18),uA*.7,.2),k.x*.6); float ba=p.y-(.44+.05*sin(p.x*5.)-(p.x-1.2)*.10); tt=mix(tt,vec3(.030,.028,.020),smoothstep(.10,.05,abs(ba+.02))*smoothstep(2.15,1.9,p.x)); tt=mix(tt,vec3(.10,.085,.035)+uB*.08,smoothstep(.25,.40,ba)*.8); tt=mix(tt,vec3(.88,.72,.38),smoothstep(.045,.02,abs(ba+.145))*.8);
    al=mix(co*(.3+.8*smoothstep(0.,.16,hh)),tt*(.35+.75*smoothstep(.02,.16,bo))*(.8+.4*k.y),smoothstep(-.15,.35,p.x)); vec2 rl=(k.zw-.5)*.35*smoothstep(0.,.3,bo);
    // plaques de la lèvre et fossettes qui sentent la chaleur
    float lv=p.y-gu.y; if(lv<.17){ float f=fract(p.x*5.5); al=mix(vec3(.80,.66,.38),uA*.6,.15)*(.35+.65*smoothstep(0.,.10,min(f,1.-f)))*(.75+.4*k.x); float fo=length(vec2((f-.5)/5.5,lv-.095)*vec2(1.,1.5)); if(p.x>1.35) al*=1.-.9*smoothstep(.045,.025,fo); rl*=.3; } if(lv<.035&&p.x>.3){ al=gen; rug=.15; }
    N=normalize(vec3(-g*.95+rl,1.)); al*=1.-.95*smoothstep(.05,.03,length((p-NAR)*vec2(1.,1.5)));
    // œil : iris fendu, humide, sous l'arcade
    vec2 ey=p-OEIL; float re=length(ey*vec2(1.,1.06)), pau=ey.y-(.115-.10*ey.x); if(re<.225) al*=mix(.25,1.,smoothstep(.175,.225,re));
    if(re<.175&&pau<0.){ float an=atan(ey.y,ey.x); float fib=n(vec2(an*9.,re*16.))*.6+n(vec2(an*23.,re*30.))*.4; vec3 ir=mix(mix(vec3(1.,.72,.10),vH,.35),vec3(1.,.28,.04),smoothstep(.06,.17,re))*(.35+1.05*fib); float fe=smoothstep(.030*(1.-pow(abs(ey.y)/.17,2.))+.004,.0,abs(ey.x)-.004); c=mix(ir,vec3(.004),smoothstep(0.,.6,fe)); c*=smoothstep(.178,.150,re)*(.55+.45*smoothstep(0.,-.10,pau)); c+=vec3(1.)*smoothstep(.034,.014,length(ey-vec2(.055,.050)))*.95+env(ey*4.)*.18; fini(c,a,om); return; } }
  else if(db>0.){
    float h0=relB(q); vec2 g=vec2(relB(q+vec2(e,0.))-h0,relB(q+vec2(0.,e))-h0)/e; float lv=gl.x-q.y; float f=fract(q.x*5.5+.4); al=mix(vec3(.84,.74,.48),uA*.65,.15)*(.40+.60*smoothstep(0.,.10,min(f,1.-f))); if(lv>.19){ vec2 id; vec2 vo=voro(q*vec2(4.,7.)+9.,id); al=mix(vec3(.78,.69,.46),uA*.6,.15)*(.45+.6*smoothstep(0.,.16,vo.y-vo.x))*(.8+.35*h4(id).x); }
    if(lv<.075&&q.x>.3){ al=gen; rug=.14; float tf=fract(q.x*9.); if(lv<.065*(1.-abs(tf-.5)*2.6)) al=vec3(.92,.87,.73); } al*=.85; N=normalize(vec3(-g*.95,1.)); N.xy=vec2(N.x*ca+N.y*sa,-N.x*sa+N.y*ca); }
  else { // intérieur de la gueule : chair humide, plis, gorge sombre
    vec2 w=p-A; float pf=length(w), pli=sin(atan(w.y,w.x)*26.+n(p*9.)*2.); al=gen*(.35+.85*smoothstep(.05,.7,pf))*(.85+.15*pli); N=normalize(vec3(pli*.22,.1,.9)); rug=.10; em=vH*.07; }
  N=normalize(vec3(N.x*t+N.y*dos,N.z)); c=eclaire(al,N,rug,.06,em); float ir2=dot(N.xy,vec2(.7,-.7)); c+=(.5+.5*cos(6.283*(ir2*1.2+vec3(0.,.33,.67))))*pow(1.-N.z,1.6)*.07; c*=.62+.38*smoothstep(-.75,.35,p.y); 
  { vec4 hk=h4(floor(p*9.)+31.); float k=smoothstep(-.10,.85,p.x+(hk.x-.5)*.22); if(k<1.){ float vv=p.y>0.?p.y/max(gu.x,.1):q.y/max(-gl.y,.1); c=mix(corps(-p.x,vv,dos),c,k); } } a*=nuq;
  c+=mix(vH,vec3(1.),.2)*smoothstep((.030+px*.6)/R,.004,D)*.30; fini(c,a,om);
}`;
// ---- CRÉATURES : mégalodon et araignée géante, peints ici ; leurs contours sont ceux de la collision ----
const FINI = `
in vec2 vW,vQ,vD; in float vR; uniform vec3 vH; uniform float uCache,uTe; uniform vec4 uTt,uTp;
//LUM
void fini(vec3 c,float a,float omb){ float pl=1.,vi=0.; if(uCache>.5){ dist(vW,pl,vi); c*=(.42+.58*smoothstep(.0,.55,pl))*1.28; } else c=c*1.55+vH*.012; vec4 s=vec4(min(c,vec3(1.35))*a,a+(1.-a)*omb); if(uCache>.5){ float px=uV.w/uRes.y; s*=1.-smoothstep(-px*.75,px*.75,max(vi,0.)-max(pl,0.)); } o=s; }
float tri(vec2 p,vec2 a,vec2 b,vec2 c){ float s=sign((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)); vec2 e=b-a,f=c-b,g=a-c; return min(min(s*(e.x*(p.y-a.y)-e.y*(p.x-a.x))/length(e),s*(f.x*(p.y-b.y)-f.y*(p.x-b.x))/length(f)),s*(g.x*(p.y-c.y)-g.y*(p.x-c.x))/length(g)); }
`;
const REQUIN = FINI+`
const int NP=41,NJ=12; const float PAS=0.25,JA=0.68,JP=.13;
const vec4 PR[41]=vec4[41](vec4(0.05,-0.03,-0.03,0.),vec4(0.1912,-0.1024,-0.1,0.),vec4(0.317,-0.1529,-0.17,0.),vec4(0.421,-0.1814,-0.21,0.),vec4(0.5092,-0.3445,-0.21,0.),vec4(0.5845,-0.5276,-0.21,0.),vec4(0.6546,-0.6516,-0.21,0.),vec4(0.7184,-0.7456,-0.21,0.),vec4(0.7754,-0.8055,-0.21,0.),vec4(0.829,-0.8435,-0.21,0.),vec4(0.8748,-0.8702,-0.21,0.),vec4(0.91,-0.8941,-0.21,0.),vec4(0.9377,-0.9132,-0.21,0.),vec4(0.9579,-0.9256,-0.21,0.),vec4(0.97,-0.93,-0.21,0.),vec4(0.9748,-0.9266,-0.21,0.),vec4(0.9733,-0.9169,-0.21,0.),vec4(0.9652,-0.9012,-0.21,0.),vec4(0.95,-0.88,-0.21,0.),vec4(0.9269,-0.8523,-0.21,0.),vec4(0.8962,-0.8181,-0.21,0.),vec4(0.86,-0.7799,-0.21,0.),vec4(0.82,-0.74,-0.21,0.),vec4(0.7747,-0.6976,-0.21,0.),vec4(0.7238,-0.6519,-0.21,0.),vec4(0.6709,-0.6052,-0.21,0.),vec4(0.62,-0.56,-0.21,0.),vec4(0.5711,-0.5161,-0.21,0.),vec4(0.5225,-0.4725,-0.21,0.),vec4(0.4752,-0.4302,-0.21,0.),vec4(0.43,-0.39,-0.21,0.),vec4(0.3872,-0.3521,-0.21,0.),vec4(0.3462,-0.3159,-0.21,0.),vec4(0.3071,-0.2818,-0.21,0.),vec4(0.27,-0.25,-0.21,0.),vec4(0.2348,-0.2213,-0.21,0.),vec4(0.2024,-0.1961,-0.21,0.),vec4(0.1748,-0.1741,-0.21,0.),vec4(0.1549,-0.1562,-0.21,0.),vec4(0.1422,-0.143,-0.21,0.),vec4(0.13,-0.13,-0.21,0.));
const vec2 JW[12]=vec2[12](vec2(-0.245,-0.25),vec2(-0.23,-0.3478),vec2(-0.215,-0.4112),vec2(-0.215,-0.4658),vec2(-0.215,-0.5155),vec2(-0.215,-0.5618),vec2(-0.215,-0.6055),vec2(-0.215,-0.6472),vec2(-0.215,-0.6873),vec2(-0.215,-0.726),vec2(-0.215,-0.7635),vec2(-0.215,-0.8));
const vec2 FN[49]=vec2[49](vec2(3.2,0.8),vec2(3.55,1.25),vec2(3.95,1.62),vec2(4.45,1.92),vec2(4.86,2.05),vec2(4.74,1.72),vec2(4.72,1.38),vec2(4.82,1.08),vec2(5.08,0.78),vec2(2.55,-0.4),vec2(2.85,-0.95),vec2(3.3,-1.42),vec2(3.85,-1.8),vec2(4.4,-2.),vec2(4.22,-1.62),vec2(3.98,-1.22),vec2(3.8,-0.85),vec2(3.72,-0.48),vec2(7.2,0.36),vec2(7.55,0.72),vec2(7.95,0.92),vec2(7.85,0.65),vec2(8.05,0.26),vec2(6.1,-0.5),vec2(6.4,-0.92),vec2(6.95,-1.22),vec2(6.88,-0.85),vec2(7.1,-0.36),vec2(7.75,-0.26),vec2(8.05,-0.58),vec2(8.5,-0.78),vec2(8.42,-0.5),vec2(8.6,-0.16),vec2(9.2,0.17),vec2(9.6,0.36),vec2(10.05,0.8),vec2(10.5,1.4),vec2(10.95,1.92),vec2(11.08,1.86),vec2(10.82,1.3),vec2(10.62,0.75),vec2(10.52,0.25),vec2(10.54,-0.22),vec2(10.68,-0.72),vec2(10.86,-1.22),vec2(10.72,-1.26),vec2(10.3,-0.88),vec2(9.85,-0.46),vec2(9.2,-0.17));
const int FI[7]=int[7](0,9,18,23,28,33,49);
const vec2 HH=vec2(1.75,-0.21);
float nage(vec2 p,int a,int b){ float d=1e9,s=1.; for(int i=a,j=b-1;i<b;j=i,i++){ vec2 e=FN[j]-FN[i],w=p-FN[i],q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(q,q)); bvec3 c=bvec3(p.y>=FN[i].y,p.y<FN[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; } return -s*sqrt(d); }
vec4 prof(float x){ float f=clamp(x/PAS,0.,float(NP-1)-.001); int i=int(f); return mix(PR[i],PR[i+1],f-float(i)); }
vec3 macho(float x){ float f=clamp((x-JA)/JP,0.,float(NJ-1)-.001); int i=int(f); return vec3(mix(JW[i],JW[i+1],f-float(i)),1.); }
float ligne(vec2 p,vec2 a,vec2 b){ vec2 e=b-a,w=p-a; return length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.)); }
// peau : dos d'ardoise, ventre pâle, frontière déchirée, balafres, denticules mouillés
vec3 cuir(vec2 p,out float rug,out vec2 pe){
  float g=fbm(p*vec2(1.1,2.4)+uTp.w*9.), f=fbm(p*vec2(5.,9.)); float lim=-.10+.34*(g-.5)+.16*(n(vec2(p.x*5.,3.))-.5)-.10*smoothstep(2.6,.2,p.x)+.10*smoothstep(6.,9.,p.x);
  vec3 dos=mix(vec3(.085,.115,.135),uB*.42,.34)*(.55+1.0*f), flanc=mix(vec3(.24,.29,.31),uA*.35,.22)*(.6+.8*f), ven=mix(vec3(.74,.76,.70),uA*.7,.16)*(.72+.45*f);
  vec3 c=mix(flanc,dos,smoothstep(.02,.62,p.y+.18*(g-.5))); c=mix(ven,c,smoothstep(-.06,.05,p.y-lim)); c=mix(c,c*.45,smoothstep(.62,.80,fbm3(p*vec2(2.6,4.)+4.))*.55);
  // balafres de combats
  float ci=0.; vec2 q=p-vec2(3.1,.35); ci=max(ci,smoothstep(.022,.004,abs(q.y-.35*q.x-.06*sin(q.x*7.)))*step(abs(q.x),.62)); q=p-vec2(5.6,.28); for(int i=0;i<4;i++) ci=max(ci,smoothstep(.020,.004,abs(q.x-.13*float(i)+.45*q.y))*step(abs(q.y+.03*float(i)),.24)); q=p-vec2(1.05,.46); ci=max(ci,smoothstep(.016,.004,abs(q.x+q.y*.9))*step(abs(q.y),.17)); q=p-vec2(7.0,.1); ci=max(ci,smoothstep(.018,.004,abs(q.y+.5*q.x))*step(abs(q.x),.35));
  c=mix(c,mix(vec3(.52,.47,.45),vec3(.60,.25,.22),n(p*9.)*.7),ci*.75);
  // ouïes
  for(int i=0;i<5;i++){ float k=float(i), gx=2.28+.17*k+.07*cos((p.y+.05)*4.)+.018*sin(uTt.y*.5+k*.5); float d=p.x-gx; float m=smoothstep(.46-.03*k,.36-.03*k,abs(p.y+.08)); c*=1.-.88*m*smoothstep(.024+.030*(.5+.5*sin(uTt.y*.5+k*.5)),.0,abs(d)); c+=c*m*smoothstep(.07,.03,abs(d-.05))*.7; }
  c*=1.-.45*smoothstep(.016,.0,abs(p.y-.20+.02*sin(p.x*3.)))*smoothstep(2.,3.,p.x); // ligne latérale
  vec2 pg=p*vec2(26.,30.); vec2 fi=fract(pg+vec2(.5*mod(floor(pg.y),2.),0.))-.5; float de=smoothstep(.5,.1,length(fi)); c*=.86+.22*de; pe=fi*.10+(vec2(f,g)-.5)*.35; rug=.22+.25*(1.-de)+.2*ci;
  if(p.x<1.5){ vec2 id; vec2 v=voro(p*vec2(13.,13.),id); c*=1.-.55*smoothstep(.16,.05,v.x)*smoothstep(1.4,.5,p.x)*step(.45,h4(id).x); } // pores du museau
  return c; }
void main(){
  float px=uV.w/uRes.y, pr=px/vR; vec2 p=vQ, nd=normalize(vD), ta=vec2(nd.y,-nd.x)*(uTp.z>0.?-1.:1.); float ou=uTp.y; vec4 r=prof(p.x); // r : dos, ventre, palais
  float corps=min(min(r.x-p.y,p.x),9.95-p.x); corps=min(corps,p.y-(p.x<HH.x?r.z:r.y));
  float co=cos(ou), si=sin(ou); vec2 dq=p-HH, q=HH+vec2(dq.x*co+dq.y*si,-dq.x*si+dq.y*co); vec3 jw=macho(q.x); float mach=min(min(jw.x-q.y,q.y-jw.y),min(q.x-JA,JA+JP*float(NJ-1)-q.x));
  vec2 A=vec2(.9,HH.y), dA=A-HH, Cq=HH+vec2(dA.x*co-dA.y*si,dA.x*si+dA.y*co); float bou=ou>.02?tri(p,HH,A,Cq):-1.;
  vec2 pq=rot(uTt.z)*(p-vec2(3.1,-.45))+vec2(3.1,-.45); float pec=nage(pq,FI[1],FI[2]), fin=-9.; int kf=0; for(int i=0;i<6;i++) if(i!=1){ float d=nage(p,FI[i],FI[i+1]); if(d>fin){ fin=d; kf=i; } }
  float D=max(max(corps,mach),max(max(bou,fin),pec)); float a=smoothstep(-pr*.7,pr*.7,D); float om=.42*smoothstep(-.30,0.,D);
  if(a<=0.){ fini(vec3(0.),0.,om); return; }
  vec3 al,em=vec3(0.),N=vec3(0.,0.,1.),c; float rug=.3, clair=1.; vec2 pe; vec3 gen=mix(vec3(.40,.085,.10),vH*.4,.12);
  // dents : deux rangées en scie, plantées dans la gencive
  float du=-1.,db=-1.; if(ou>.05){ float t=p.x/.125, f=abs(fract(t)-.5)*2., k=h4(vec2(floor(t),7.)).x; if(p.x>.48&&p.x<1.55&&p.y<r.z+.02) du=(.20*(1.-.45*smoothstep(.8,1.6,p.x))*(.75+.4*k)*(1.-f)-(r.z-p.y))*.55; t=q.x/.135+.3; f=abs(fract(t)-.5)*2.; k=h4(vec2(floor(t),17.)).x; if(q.x>.72&&q.x<1.55&&q.y>jw.x-.02) db=(.17*(.75+.4*k)*(1.-f)-(q.y-jw.x))*.55; }
  if(pec>0.){ float l=clamp((p.y+.5)/-1.45,0.,1.); al=mix(vec3(.075,.10,.12),uB*.35,.30)*(.6+.8*fbm(p*vec2(6.,3.))); al=mix(al,al*.35,smoothstep(.7,1.,l)); float ra=sin((p.x-.55*l)*34.+p.y*9.); al*=.90+.12*ra; N=normalize(vec3(nd*(.35-.5*smoothstep(.0,.22,pec))+ta*.30,.85)); rug=.30; clair=.65+.45*smoothstep(0.,.35,pec); }
  else if(max(du,db)>0.&&max(corps,mach)<=.0){ float d=max(du,db); al=mix(vec3(.62,.50,.36),vec3(.95,.92,.83),smoothstep(0.,.030,d)); N=normalize(vec3(nd*.2,.8)); rug=.10; }
  else if(corps>0.||mach>0.){ bool m=corps<=0.; vec2 s=m?q:p; float hi=m?HH.y+.55:r.x, lo=m?jw.y:r.y; if(!m&&p.x<HH.x) lo=min(r.z-.05,-.55*smoothstep(0.,1.6,p.x)-.06); float v=clamp((s.y-.5*(hi+lo))/max(.02,.5*(hi-lo)),-.995,.995); al=cuir(s,rug,pe);
    float mus=.03*sin(p.x*3.1)*smoothstep(3.5,7.,p.x); N=normalize(vec3(nd*(v+pe.y)+ta*(pe.x+mus-.55*smoothstep(1.2,.0,p.x)),sqrt(1.-v*v)+.12));
    float gu=m?(jw.x-q.y):(p.x<HH.x?p.y-r.z:9.); if(ou>.02||p.x>.45) if(gu<.065&&p.x>.42){ al=mix(gen,al,smoothstep(.030,.065,gu)); rug=.14; }
    if(!m){ vec2 e=p-vec2(1.10,.17); float re=length(e); al*=mix(.35,1.,smoothstep(.10,.20,re)); if(re<.088){ al=vec3(.006); N=normalize(vec3(vec2(e.x,e.y)/.088*.75*vec2(-1.,1.),.75)); N=normalize(vec3(nd*e.y/.1+ta*e.x/.1,.7)); rug=.03; em=vec3(1.)*smoothstep(.028,.010,length(e-vec2(-.022,.034)))*.9+vH*.16*smoothstep(.045,.088,re)*smoothstep(.092,.080,re)*2.; float me=smoothstep(.58,.84,ou)*smoothstep(.10,-.06,-e.y-.10+.2*smoothstep(.58,.84,ou)); al=mix(al,vec3(.58,.57,.52),me); em*=1.-me; rug=mix(rug,.4,me); }
      al*=1.-.9*smoothstep(.045,.015,length((p-vec2(.34,.00))*vec2(1.,2.2))); clair*=1.-.55*smoothstep(.30,.0,-(-.5-p.y)+.0)*smoothstep(2.4,2.7,p.x)*smoothstep(4.0,3.4,p.x)*step(p.y,-.2); }
    clair*=.52+.48*smoothstep(-1.,.15,v); }
  else if(bou>0.){ vec2 w=p-HH; float pf=length(w), pl=sin(atan(w.y,w.x)*30.+n(p*9.)*2.); al=gen*(.18+.95*smoothstep(.1,.95,pf))*(.85+.15*pl); N=normalize(vec3(pl*.2,.1,.9)); rug=.12; em=vH*.04; }
  else { float l=clamp(fin*4.,0.,1.); al=mix(vec3(.085,.115,.135),uB*.40,.32)*(.55+.9*fbm(p*vec2(4.,7.)+2.)); float ra=sin(p.x*(kf==5?17.:30.)-p.y*(kf==5?sign(p.y)*13.:11.)); al*=.88+.14*ra; N=normalize(vec3(nd*(.25*sign(p.y))+ta*(.35-.5*l),.8)); clair=.62+.42*l; rug=.32; }
  float ya=smoothstep(2.5,9.5,p.x)*sin(uTt.y-p.x*.5); N=normalize(N+vec3(ta*ya*.75,0.)); clair*=1.+.22*ya;
  c=eclaire(al,N,rug,.05,em)*clair;
  // la lumière de la surface ondule sur son dos
  float ca=1.-abs(2.*fbm3(vW*1.15+vec2(uT*.16,uT*.11))-1.); c+=mix(uA,vec3(1.),.3)*pow(ca,9.)*.07*smoothstep(.2,-.7,N.y)*step(0.,max(corps,max(mach,fin))); c*=1.-.75*uTt.x;
  c+=(1.-uTt.x)*mix(vH,vec3(1.),.25)*smoothstep((.028+px*.6)/vR,.003,D)*.32; fini(c,a,om);
}`;
const ARAIGNEE = FINI+`
// ---- pattes : chitine sombre, anneaux clairs aux articulations, poils couchés, griffe luisante ----
void patte(){
  float px=uV.w/uRes.y, v=vQ.y, av=abs(v), dw=(1.-av)*vR, a=smoothstep(-px*.7,px*.7,dw), om=.45*smoothstep(1.+.10/vR,1.,av); if(a<=0.){ fini(vec3(0.),0.,om); return; }
  vec2 nd=normalize(vD), ta=vec2(nd.y,-nd.x); v=clamp(v,-.998,.998); float u=vQ.x, ep=uTp.x, th=asin(v)/1.5708, g=uTt.w*31.;
  float j1=abs(u-uTt.x)/ep, j2=abs(u-uTt.y)/ep, f=(u-uTt.y)/(uTt.z-uTt.y), art=max(smoothstep(1.1,.2,j1),smoothstep(.9,.2,j2));
  float gr=fbm(vec2(u*5.,th*2.5+g)); vec3 noir=mix(vec3(.050,.036,.030),uC,.30), brun=mix(vec3(.20,.115,.062),uB*.40,.28), clair=mix(vec3(.48,.30,.15),vH*.6,.30);
  vec3 al=mix(noir,brun,gr*.95); float an=smoothstep(.10,.0,abs(j1-1.45)-.18)+smoothstep(.10,.0,abs(j2-1.15)-.12)+smoothstep(.08,.0,abs(u-uTt.x*.55)-.04); al=mix(al,clair*(.55+.6*gr),clamp(an,0.,1.)*.42);
  // poils : fins traits couchés vers la griffe
  float po=n(vec2(u*9.-av*1.6,th*13.+g)), p2=n(vec2(u*17.-av*2.6,th*26.+g+5.)); float poil=smoothstep(.60,.80,po*.55+p2*.5); al=mix(al,clair*.55+vec3(.05),poil*.45*(1.-art)); al*=1.-.55*smoothstep(.16,.0,abs(j1-.02)*.6);
  vec3 N=normalize(vec3(nd*(v+(po-.5)*.55)+ta*((p2-.5)*.6+.35*art*sin(min(j1,j2)*4.)),sqrt(1.-v*v)+.10)); float rug=mix(.40,.14,max(art,smoothstep(.1,.5,f))); if(f>.35){ al=mix(al,vec3(.018,.012,.012),smoothstep(.35,.62,f)); }
  vec3 em=vH*smoothstep(.86,1.,f)*.30; vec3 c=eclaire(al,N,rug,.10,em); c+=mix(uA,vec3(1.),.2)*pow(av,7.)*.16*(.5+po); c*=.58+.42*smoothstep(-1.,.1,-v*sign(nd.y+.001)); c*=mix(1.,.50,uTp.y);
  c*=1.22; c+=mix(vH,vec3(1.),.35)*smoothstep(.026+px*.6,.003,dw)*.30*mix(1.,.4,uTp.y); fini(c,a,om); }
// ---- corps : volumes réels parcourus par le rayon du regard ----
float elli(vec3 p,vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
float caps(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 e=b-a,w=p-a; float h=clamp(dot(w,e)/dot(e,e),0.,1.); return length(w-e*h)-mix(r0,r1,h); }
float um(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
vec4 croc; int mat;
const vec4 YE[4]=vec4[4](vec4(1.10,.26,.17,.125),vec4(.98,.40,.25,.085),vec4(1.13,.07,.30,.070),vec4(.82,.45,.30,.070));
float carte(vec3 p){
  float z=abs(p.z); vec3 s=vec3(p.xy,z); float d=elli(p-vec3(-1.75,.28,0.),vec3(1.35,1.,1.)); mat=0; float e=elli(p-vec3(.1,.05,0.),vec3(.85,.58,.70)); e=um(e,elli(p-vec3(.78,.12,0.),vec3(.42,.42,.44)),.04); e=min(e,elli(p-vec3(-.55,.02,0.),vec3(.30,.30,.26))); if(e<d){ d=e; mat=1; }
  e=caps(s,vec3(1.02,-.02,.20),vec3(1.26,-.52,.21),.20,.20); if(e<d){ d=e; mat=2; } e=min(caps(s,vec3(.85,-.2,.46),vec3(1.38,-.28,.52),.09,.09),caps(s,vec3(1.38,-.28,.52),vec3(1.50,-.80,.50),.09,.08)); if(e<d){ d=e; mat=4; }
  e=caps(s,vec3(croc.xy,.21),vec3(croc.zw,.16),.10,.015); if(e<d){ d=e; mat=3; } e=caps(s,vec3(-2.95,.18,.1),vec3(-3.28,.10,.12),.10,.10); if(e<d){ d=e; mat=4; }
  for(int i=0;i<4;i++){ e=length(s-YE[i].xyz)-YE[i].w; if(e<d){ d=e; mat=5+i; } } return d; }
void corpsA(){
  float px=uV.w/uRes.y, R=uTp.x, sg=uTp.z, pr=px/R; vec2 t=uTt.zw, dos=vec2(t.y,-t.x)*sg, rel=(vW-uTt.xy)/R, p=vec2(dot(rel,t),dot(rel,dos)); float aa=-.55+1.05*uTp.y; croc=vec4(1.26,-.58,1.26+.50*sin(aa),-.58-.50*cos(aa));
  vec3 q=vec3(p,1.6); float d=0., mi=1e9; int m=0; bool hit=false; for(int i=0;i<34;i++){ d=carte(q); if(d<mi) mi=d; if(d<.006){ hit=true; m=mat; break; } q.z-=d*.92; if(q.z<-1.2) break; }
  float a=hit?1.:smoothstep(pr*1.1,0.,mi); vec2 oe=(p-vec2(-.8,.05))/vec2(2.9,1.6); float om=.45*smoothstep(1.,.55,length(oe)); if(a<=0.){ fini(vec3(0.),0.,om); return; } if(!hit){ carte(q); m=mat; }
  vec2 e=vec2(.012,0.); float d0=carte(q); vec3 N=normalize(vec3(carte(q+e.xyy)-d0,carte(q+e.yxy)-d0,carte(q+e.yyx)-d0)+1e-5); float ao=clamp(.35+2.2*carte(q+N*.30),0.,1.);
  float ri=smoothstep(.55,.02,N.z); vec3 al,em=vec3(0.); float rug=.4; vec3 noir=mix(vec3(.045,.034,.030),uC,.30), brun=mix(vec3(.19,.115,.065),uB*.40,.28), cla=mix(vec3(.66,.38,.15),vH*.8,.35);
  if(m==0){ // abdomen : velours, dessin de crâne et de flammes, veines
    vec2 w=q.xy-vec2(-1.75,.28); float an=atan(w.y,w.x), f=fbm(q.xy*vec2(3.,4.)+7.); al=mix(noir,brun,f*.9); float y=abs(q.z), lo=w.x;
    float des=abs(w.y-.38-.10*sin(lo*5.5+1.)); al=mix(al,cla,smoothstep(.085,.045,des)*smoothstep(1.15,.8,abs(lo))*.85); float ch=abs(fract(lo*2.3+w.y*1.1)-.5); al=mix(al,cla*.8,smoothstep(.10,.04,ch)*smoothstep(.34,.18,abs(w.y-.02))*smoothstep(1.1,.7,abs(lo))*.75);
    float po=n(vec2(an*26.,length(w)*5.)+3.), p2=n(vec2(an*60.,length(w)*9.)); al=mix(al,al*1.9+.03,smoothstep(.45,.85,po*.5+p2*.5)); N=normalize(N+vec3((po-.5)*.55,(p2-.5)*.55,0.)); rug=.42; }
  else if(m==1){ vec2 w=q.xy-vec2(.05,.1); float an=atan(w.y,w.x), l=length(w), f=fbm(q.xy*6.); al=mix(noir*1.1,brun*1.1,f); float ra=abs(fract(an*1.6)-.5); al*=.55+.65*smoothstep(.02,.14,ra+(1.-smoothstep(.1,.3,l))); al=mix(al,cla*.75,smoothstep(.07,.02,abs(w.y-.30+.08*w.x))*smoothstep(.9,.6,abs(w.x))*.7); float po=n(vec2(q.x*34.-q.y*9.,q.y*8.)); al=mix(al,cla*.4,smoothstep(.68,.85,po)*.6); N=normalize(N+vec3((po-.5)*.35,(f-.5)*.5,0.)); rug=.24; }
  else if(m==2){ float f=fbm(q.xy*vec2(9.,5.)); al=mix(noir,mix(vec3(.26,.06,.03),vH*.28,.4),smoothstep(.1,-.55,q.y))*(.6+.8*f); rug=.16; float po=n(q.xy*vec2(40.,12.)); N=normalize(N+vec3((po-.5)*.3,0.,0.)); }
  else if(m==3){ float l=clamp(length(q.xy-croc.xy)/.5,0.,1.); al=mix(vec3(.16,.035,.02),vec3(.010,.006,.006),l); rug=.05; em=uA*.0+vH*smoothstep(.80,1.,l)*(.8+.4*sin(uT*5.)); }
  else if(m==4){ al=mix(noir,brun,fbm(q.xy*9.)); float po=n(q.xy*vec2(22.,30.)); al=mix(al,cla*.5,smoothstep(.6,.8,po)*.6); N=normalize(N+vec3(po-.5,0.,0.)*.5); }
  else { vec4 y=YE[m-5]; al=vec3(.008); rug=.02; vec2 l=(q.xy-y.xy)/y.w; em=vH*exp(-dot(l,l)*2.6)*(.55+.25*sin(uT*1.3+float(m)))+vec3(1.)*smoothstep(.34,.12,length(l-vec2(.28,.38))); em+=uA*.35*pow(1.-N.z,2.); }
  vec3 Nw=normalize(vec3(N.x*t+N.y*dos,N.z)); vec3 c=eclaire(al,Nw,rug,.08,em*0.)*mix(.35,1.,ao)+em; c+=mix(uA,vec3(1.),.25)*pow(ri,4.)*.14*(m<5?1.:0.); c*=.62+.38*smoothstep(-.9,.5,N.y);
  c*=1.28; c+=mix(vH,vec3(1.),.35)*smoothstep(.16,.0,N.z)*.14; fini(c,a,om); }
void main(){ if(uTe<.5) patte(); else corpsA(); }`;
const ENFER = FINI+`
uniform vec4 uEx; // scie : angle de rotation
// ---- pique géant : fer noir martelé à trois faces, arête vive, fissures de braise qui montent de la base ----
void jet(){
  float px=uV.w/uRes.y, ep=uTp.x, av=abs(vQ.y), u=vQ.x/ep, hw=min(1.,u/3.4), dw=(1.-av)*vR*(u<3.4?.96:1.), a=smoothstep(-px*.7,px*.7,dw); if(a<=0.){ fini(vec3(0.),0.,0.); return; }
  float x=vQ.y*vR/ep, v=vQ.y, g=uTt.w*23.; vec2 nd=normalize(vD), ta=vec2(nd.y,-nd.x); vec2 p=vec2(x,u)+g; float ar=-.16+.10*sin(u*1.7+g)*.4;
  // trois faces taillées à coups de marteau
  float f1=smoothstep(ar-px/ep/hw,ar+px/ep/hw,v), f2=smoothstep(.56,.56+.03,v); vec3 N=mix(vec3(-.74,-.10,.62),vec3(.34,-.06,.90),f1); N=mix(N,vec3(.90,0.,.40),f2);
  vec2 id; vec2 vo=voro(p*vec2(2.3,1.5),id); vec4 h=h4(id+31.); N.xy+=(h.xy-.5)*.34+(vec2(fbm3(p*6.),fbm3(p*6.+4.))-.5)*.55; N=normalize(N);
  float gr=fbm(p*vec2(5.,2.)), st=n(vec2(x*34.,u*2.2+g)); vec3 al=mix(vec3(.070,.060,.064),vec3(.235,.205,.200),gr)*(.72+.5*st); float ro=smoothstep(.52,.74,fbm(p*vec2(1.6,.9)+7.)); al=mix(al,vec3(.20,.055,.026)*(.6+.8*gr),ro*.75);
  // gorge gravée le long de l'arête et entailles
  float go=smoothstep(.055,.02,abs(v-.22))*smoothstep(1.1,1.7,u)*smoothstep(3.3,3.0,u); al*=1.-.65*go; float en=smoothstep(.06,.02,abs(fract(u*.9+x*.35)-.5)*.9)*step(.62,h4(vec2(floor(u*.9+x*.35),g)).x)*step(3.5,u); al*=1.-.6*en;
  // fissures de braise
  float fi=vo.y-vo.x, ch=smoothstep(1.2,5.5,u); float br=(exp(-fi*34.)*1.25+exp(-fi*9.)*.16)*ch*(.65+.35*sin(uT*1.7+u*1.3+g)); vec3 em=vec3(1.30,.34,.06)*br+vec3(.9,.16,.03)*go*.35; em+=vec3(.50,.07,.015)*smoothstep(3.5,9.,u)*.45;
  // collier de fer riveté au pied de la pointe
  float co=smoothstep(.34,.30,abs(u-3.75)); if(co>0.){ float q=(u-3.75)/.32; vec2 ri=vec2(fract(x*2.1+.5)-.5,q*.34); float rr=length(ri*vec2(.9,1.)); vec3 Nc=normalize(vec3(v*.95,-q*.8,.65)); if(rr<.16) Nc=normalize(vec3(ri*5.,.55)); al=mix(al,mix(vec3(.30,.23,.19),vec3(.46,.36,.28),step(rr,.16))*(.7+.5*st)*(1.-.6*smoothstep(.05,.0,abs(rr-.17))),co); N=normalize(mix(N,Nc,co)); em*=1.-co; }
  else N=normalize(N+vec3(v*.30,0.,0.));
  vec3 Nw=normalize(vec3(nd*N.x+ta*N.y,N.z)); vec3 c=eclaire(al,Nw,.26,.80,em); c+=vec3(1.,.80,.66)*smoothstep(px/ep/hw*1.6+.012,.0,abs(v-ar))*.30*(.4+st)*step(u,3.4); c*=mix(1.12,.74,smoothstep(0.,9.,u));
  c+=mix(vH,vec3(1.,.45,.15),.45)*smoothstep(.032+px*.7,.004,dw)*.62; fini(c,a,0.); }
// ---- scie de sang : quatorze dents, acier noir trempé de rouge ----
const float SN=14.;
float lg(vec2 p,vec2 a,vec2 b){ vec2 e=b-a; float s=sign(e.x*(-a.y)-e.y*(-a.x)); return s*(e.x*(p.y-a.y)-e.y*(p.x-a.x))/length(e); }
void sang(){
  float px=uV.w/uRes.y, R=uTp.x; vec2 w=(vW-uTt.xy)/R; float r=length(w); if(r>1.06){ fini(vec3(0.),0.,0.); return; } vec2 p=rot(uEx.x)*w; float st=TAU/SN, an=atan(p.y,p.x), f=mod(an,st); vec2 q=r*vec2(cos(f),sin(f)); float cr=.26*st; vec2 T0=vec2(1.,0.),V=.80*vec2(cos(cr),sin(cr)),T1=vec2(cos(st),sin(st));
  float d=(f<cr?lg(q,T0,V):lg(q,V,T1))*R, a=smoothstep(-px*.7,px*.7,d); if(a<=0.){ fini(vec3(0.),0.,0.); return; }
  float e=d/R; vec3 N=vec3(0.,0.,1.); float b=smoothstep(.10,.0,e); N=normalize(vec3(w/max(r,.01)*b*.9,1.)); float bro=n(vec2(r*64.,an*2.))*.6+n(vec2(r*130.,an*3.))*.4; float re=pow(abs(cos(atan(w.y,w.x)-.8)),10.)+.6*pow(abs(cos(atan(w.y,w.x)-2.4)),18.);
  vec3 al=mix(vec3(.13,.115,.125),vec3(.30,.27,.28),bro)*(.55+.55*re); al=mix(al,vec3(.62,.56,.56),b*.55); float rug=.28,met=.85;
  // rainures et moyeu
  float ra=smoothstep(.016,.006,abs(r-.66))+smoothstep(.014,.005,abs(r-.40)); al*=1.-.7*min(ra,1.); float k=abs(fract(an/TAU*7.)-.5); float aj=smoothstep(.10,.07,length(vec2((k)*r*.9,(r-.53)*1.))); al=mix(al,vec3(.02,.004,.006),aj);
  // sang épais : nappes qui filent vers les dents, gouttes et reflets mouillés
  vec2 sp=vec2(an*2.2+1.2*r,r*2.1); float na=fbm(vec2(cos(an),sin(an))*1.6+r*1.5+uTt.w*9.), fi=fbm(vec2(an*5.5-r*2.5,r*1.6+uTt.w*7.)); float m=smoothstep(.47,.54,na*.55+fi*.45+.16*smoothstep(.45,1.,r)-.02); m=max(m,smoothstep(.10,.0,e)*.30);
  float m2=smoothstep(.47,.60,na*.55+fi*.45+.16*smoothstep(.45,1.,r)); vec3 sa=mix(vec3(.40,.006,.012),vec3(.13,.001,.005),m2*(.4+.6*fi)); al=mix(al,sa,m); N=normalize(N+vec3((na-.5)*1.1,(fi-.5)*1.3,0.)*m); rug=mix(rug,.10,m); met=mix(met,.10,m);
  float mo=smoothstep(.215,.195,r); al=mix(al,mix(vec3(.10,.08,.085),vec3(.40,.35,.33),smoothstep(.02,.0,abs(r-.17))),mo); float tr=smoothstep(.085,.070,r); al=mix(al,vec3(.01),tr); m*=1.-mo;
  vec3 em=vec3(.40,.005,.01)*m*(.07+.05*uBeat)+vec3(1.15,.12,.07)*smoothstep(.032+px/R,.004,e)*.60; vec3 c=eclaire(al,N,rug,met,vec3(0.))*mix(1.25,.80,m)+em; c+=vec3(1.,.75,.72)*pow(max(dot(N,normalize(vec3(-.35,-.55,.76))),0.),60.)*m*.55; fini(c,a,0.); }
void main(){ if(uTe<.5) jet(); else sang(); }`;
const SIMPLE = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uRes; uniform sampler2D uF;`;
const COLLER = SIMPLE+`uniform sampler2D uG; uniform float uE; void main(){ vec4 s=texture(uG,vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y)); float l=max(s.r,max(s.g,s.b)); o=vec4(s.rgb*(1.+uE*l*l),s.a); }`;
const CLAIR = SIMPLE+`uniform vec2 uD; void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec3 c=vec3(0.); for(int j=0;j<2;j++) for(int i=0;i<2;i++) c+=min(texture(uF,uv+(vec2(i,j)-.5)*uD).rgb,vec3(6.)); c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.70,1.30,l),1.); }`;
const RAYONS = SIMPLE+`uniform vec2 uSu; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec2 d=(uSu-uv)*.92/30.; vec3 a=vec3(0.); float k=1.; uv+=d*h(gl_FragCoord.xy); for(int i=0;i<30;i++){ vec2 q=uv+d*float(i); vec4 s=texture(uF,q); float l=max(s.r,max(s.g,s.b)); if(q.x>0.&&q.x<1.) a+=s.rgb*clamp(s.a,0.,1.)*smoothstep(.22,.75,l)*k; k*=.972; } o=vec4(a/18.,1.); }`;
const FLOU = SIMPLE+`uniform vec2 uD; void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec3 c=texture(uF,uv).rgb*.227027; c+=(texture(uF,uv+uD*1.3846).rgb+texture(uF,uv-uD*1.3846).rgb)*.3162162; c+=(texture(uF,uv+uD*3.2308).rgb+texture(uF,uv-uD*3.2308).rgb)*.0702703; o=vec4(c,1.); }`;
const FIN = SIMPLE+`
uniform vec2 uSe; uniform float uRo,uDoux; uniform sampler2D uB1,uB2,uB3,uRy; uniform vec3 uAc; uniform float uRa,uPo,uDe,uT,uBloom,uAb,uVi,uGr,uZoom,uGris,uVit; uniform vec2 uP; uniform vec4 uOn[3]; uniform vec4 uFl;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; vec2 dr=(uv-uP)*vec2(asp,1.)/uZoom; float cr=cos(uRo),sr=sin(uRo); uv=uP+vec2(dr.x*cr-dr.y*sr,dr.x*sr+dr.y*cr)/vec2(asp,1.)+uSe; uv=1.-abs(1.-abs(uv)); vec2 dec=vec2(0.); float li=0.;
  for(int i=0;i<3;i++){ if(uOn[i].w<=0.) continue; vec2 d=(uv-uOn[i].xy)*vec2(asp,1.); float r=length(d), e=r-uOn[i].z; float k=exp(-e*e*700.)*uOn[i].w; dec-=d/max(r,.001)*k*.012; li+=k; }
  dec*=step(.0001,uGris); /* l'onde ne déforme l'image qu'après la mort : en partie, tout reste à sa vraie place */
  uv+=dec; vec2 c=uv-.5; vec2 ab=c*dot(c,c)*uAb*.030+dec*uAb*.5;
  vec3 col=vec3(texture(uF,uv+ab).r,texture(uF,uv).g,texture(uF,uv-ab).b);
  vec3 bl=texture(uB1,uv).rgb*.50+texture(uB2,uv).rgb*.55+texture(uB3,uv).rgb*.50; col+=bl*uBloom; vec3 ry=texture(uRy,uv).rgb; float vd=clamp(texture(uF,uv).a,0.,1.); ry*=1.-.35*max(ry.r,max(ry.g,ry.b)); col+=ry*uRa*mix(.26,.34,vd)*(1.-.6*clamp(max(col.r,max(col.g,col.b)),0.,1.));
  if(uPo>0.) for(int i=0;i<3;i++){ float fi=float(i), s=5.+fi*4.; vec2 g=vec2(uv.x*asp*s+uDe*s*(1.25-.25*fi)+uT*.12*(1.+fi),uv.y*s+uT*.10*(fi-1.)+.3*sin(uT*.5+fi)); vec2 id=floor(g), f=fract(g)-.5; float a=h(id+fi*17.); if(a<.30){ f-=(vec2(h(id+3.),h(id+7.))-.5)*.6; float t=.02+.07*h(id+11.)*(1.-.3*fi); float d=length(f); float b=smoothstep(t,t*.45,d)*(.35+.65*smoothstep(t*.5,t,d)); col+=(uAc*.6+ry)*b*uPo*.22*(.5+.5*sin(uT*(1.+a*5.)+a*40.)); } } col+=(col*1.1+.03)*uFl.rgb*uFl.a+(col*.5+.03)*li*.35;
  col=mix(col,vec3(dot(col,vec3(.3,.55,.15))),uGris);
  // tons : garde les couleurs saturées, adoucit seulement les très hautes lumières
  vec3 x=max(col,0.); float mx=max(x.r,max(x.g,x.b)); float tm=mx>.6?1.-.4*exp(-(mx-.6)/.4):mx; col=x*(tm/max(mx,1e-4)); col=mix(col,vec3(tm),.55*smoothstep(1.3,4.,mx));
  if(uDoux>0.){ float L=dot(col,vec3(.3,.55,.15)); vec3 d=mix(vec3(L),col,.95); float m=max(d.r,max(d.g,d.b)); d*=m>.50?(.50+.24*(1.-exp(-(m-.50)/.30)))/m:1.; col=mix(col,d*.94,uDoux); }
  if(uVit>0.){ float y=floor(uv.y*130.); float s=h(vec2(y,3.)); float t=fract(uv.x*.35+uT*(1.2+s*1.6)+s*7.); float b=abs(uv.y-.5)*2.; col+=vec3(1.)*step(.93,s)*smoothstep(.10,0.,t)*uVit*.16*b; }
  col*=1.-uVi*smoothstep(.35,1.05,length(c*vec2(1.15,1.2)))*.75; col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*uGr*.06; o=vec4(col,1.);
}`;
const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;

// astre de chaque décor (position à l'écran selon l'avancée dans l'acte) et force de ses rayons
const ASTRE = { chronos:p=>[.34-.24*p,.05,.75], enfer:p=>[.36-.55*p,.10,.45], epave:p=>[.35-.6*p,.62,.35], gueule:(p,t)=>[.06*Math.sin(t*.4),.02*Math.cos(t*.31),0], tisse:p=>[.25-.4*p,.20,.30], couronne:p=>[.74-.42*p,-.02+.17*p,1], tempete:p=>[.25,-.10+.12*p,.45], nebuleuse:p=>[1.15-2.0*p,.12,0], astrolabe:p=>[.42-.18*p,-.04,.8], trounoir:p=>[.52-.22*p,.04,.6],
  tunnel:(p,t)=>[.40+.05*Math.sin(t*.3),.03*Math.cos(t*.23),.7], fracture:p=>[.34-.2*p,0,.6], singularite:p=>[.5-.2*p,0,1],
  prisme:p=>[.02+.22*p,.02,.45], abysse:p=>[.25-.3*p,.75,0], volcan:p=>[.42-.22*p,.08,.6], aurore:p=>[.2,.32,0], givre:p=>[.62-.45*p,.12,.5], jungle:p=>[.48-.30*p,.30,.55], antre:p=>[.30-.25*p,-.06,.35] };
const NOMS = { chronos:'Chronos', enfer:'Enfers', couronne:'Couronne', tempete:'Tempête solaire', nebuleuse:'Nébuleuse', astrolabe:'Astrolabe', trounoir:'Trou noir', tunnel:'Tunnel', fracture:'Fracture', singularite:'Singularité', prisme:'Prisme', abysse:'Fonds marins', volcan:'Volcan', aurore:'Aurore boréale', givre:'Montagnes de glace', jungle:'Temple de la jungle', antre:'Antre du serpent', tisse:'Antre des toiles', epave:"Cimetière d'épaves", gueule:'Dans la gueule' };
// couleurs d'origine de chaque décor : [claire, seconde, sombre, obstacles, motif des murs]
const BASE = {
  chronos:['#ffcf7a','#b8742a','#170d04','#ff5a3c',3],
  enfer:['#ff7444','#c01414','#1a0405','#ffc84a',14],
  couronne:['#ffcb85','#8d4bff','#1c0c3a','#ff3f68',0], tempete:['#ffb44a','#ff3a1a','#2e0707','#7cf0ff',1], nebuleuse:['#62f2e2','#e24dff','#0a1638','#ffd04a',2],
  astrolabe:['#ffd88a','#25b89c','#04262a','#ff4f4a',3], trounoir:['#ffd9a3','#4a74ff','#070a1e','#ff3d86',4], tunnel:['#6ee6ff','#a94dff','#0c0a30','#ffe04a',5],
  fracture:['#ffa3c4','#ff2455','#260518','#fff06a',6], singularite:['#ffd27a','#ff7a1e','#1c0a04','#ff2d55',7],
  prisme:['#b4caff','#8a5cff','#140e36','#ff4f9a',2], abysse:['#6df5e6','#1a86c4','#04202c','#ff7350',8], volcan:['#ffb454','#ff3d12','#1d0906','#ffd24a',1],
  aurore:['#74ffc4','#7a5cff','#0a1430','#ff6fa0',10], givre:['#dff2ff','#5aa2e0','#16324f','#ff4a78',9],
  jungle:['#ffe08a','#3f9a4e','#0b1f14','#ff5a34',11], antre:['#b6ff6a','#1f8a6a','#071a17','#ff8a3a',12],
  tisse:['#c6d4ff','#56509a','#0b0a1c','#ffa63a',13], epave:['#8af0d8','#1f7f8c','#04181f','#ffb03a',3], gueule:['#ffb3a0','#c22a4a','#26040e','#ffe9b0',1] };
const rgb = h=>{ const v=parseInt(h.slice(1),16); return [(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]; };

function creer(canvas, direct){   // direct : l'image va à l'écran sans attendre la file du navigateur (la dernière passe dessine tout d'un coup)
  const gl = canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,desynchronized:!!direct,powerPreference:'high-performance'});
  if(!gl) return null;
  const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  const par = gl.getExtension('KHR_parallel_shader_compile');
  let perdu = false; canvas.addEventListener('webglcontextlost', e=>{ e.preventDefault(); perdu = true; });
  const comp = (t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); return x; };
  const vs = comp(gl.VERTEX_SHADER,VS), erreurs = [];
  const prog = (src,v2)=>{ const fs=comp(gl.FRAGMENT_SHADER,src), p=gl.createProgram(); gl.attachShader(p,v2?comp(gl.VERTEX_SHADER,v2):vs); gl.attachShader(p,fs); gl.linkProgram(p); return {p,fs,u:{},ok:false,ko:false}; };
  const pret = q=>{ if(q.ok||q.ko) return q.ok; if(par && !gl.getProgramParameter(q.p,par.COMPLETION_STATUS_KHR)) return false;
    if(!gl.getProgramParameter(q.p,gl.LINK_STATUS)){ q.ko=true; erreurs.push(gl.getShaderInfoLog(q.fs)||gl.getProgramInfoLog(q.p)||'?'); console.warn('Spectacle :',erreurs[erreurs.length-1]); return false; } return q.ok=true; };
  const P = {  coller:prog(COLLER), clair:prog(CLAIR), rayons:prog(RAYONS), flou:prog(FLOU), fin:prog(FIN) };
  // murs et obstacles : un petit programme par matière (préparation bien plus rapide), créés à la demande
  const PM = {}, PD = {}, fige = (t,m)=>t.replace('uniform int uPat;','const int uPat='+m+';');
  const pMurs = m=>PM[m]||(PM[m]=prog(COMMUN+GRILLE+fige(MURS,m))), pDang = m=>PD[m]||(PD[m]=prog((COMMUN+GRILLE+fige(DANGERS,m)).replace('out vec4 o;','out vec4 o; uniform float uCache;'),DVS));
  let PSE = null; const pSerp = ()=>PSE||(PSE=prog(COMMUN+GRILLE+SERPENT.replace('//LUM',()=>DANGERS.slice(DANGERS.indexOf('vec3 env('),DANGERS.indexOf('// matière commune'))),VSER));
  const PBE = {}; const pBete = k=>{ const n=k==='requin'?k:['enfer','jet','sang'].includes(k)?'enfer':'araignee'; return PBE[n]||(PBE[n]=prog(COMMUN+GRILLE+(n==='requin'?REQUIN:n==='enfer'?ENFER:ARAIGNEE).replace('//LUM',()=>DANGERS.slice(DANGERS.indexOf('vec3 env('),DANGERS.indexOf('// matière commune'))),VSER)); };
  const PS = {}; const decor = s=>PS[s]||(PS[s]=prog(COMMUN+SCENES[s]+FOND));
  const U = (q,k)=>k in q.u ? q.u[k] : (q.u[k]=gl.getUniformLocation(q.p,k));
  gl.bindVertexArray(gl.createVertexArray());
  const vao0 = gl.getParameter(gl.VERTEX_ARRAY_BINDING), vaoD = gl.createVertexArray(), bufD = gl.createBuffer(); gl.bindVertexArray(vaoD); gl.bindBuffer(gl.ARRAY_BUFFER,bufD);
  for(const [i,n,o] of [[0,4,0],[1,4,16],[2,3,32]]){ gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o); gl.vertexAttribDivisor(i,1); } gl.bindVertexArray(vao0);
  const vaoS = gl.createVertexArray(), bufS = gl.createBuffer(); gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER,bufS); for(const [i,n,o] of [[0,4,0],[1,3,16]]){ gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o); } gl.bindVertexArray(vao0);
  const tex = (f,w)=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w); return t; };
  // bruit fixe : le décor est toujours le même
  const bruit = tex(gl.LINEAR,gl.REPEAT); { const d=new Uint8Array(256*256*4); let s=12345; for(let i=0;i<d.length;i++){ s=(Math.imul(s,1664525)+1013904223)>>>0; d[i]=s>>>24; } gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,d); }
  const tGrille = tex(gl.NEAREST,gl.CLAMP_TO_EDGE), tJeu = tex(gl.LINEAR,gl.CLAMP_TO_EDGE), tDist = tex(gl.LINEAR,gl.CLAMP_TO_EDGE); let gVieux = null, gProf = null; let gW=1,gH=1;
  const tDecale = tex(gl.NEAREST,gl.CLAMP_TO_EDGE); let dN = 0, dSigne = '', dMemo = new Map();
  // l : murs hors des cases [x, y (en cases), sorte (1 bloc, 2 à 5 pente, 6 brisé)]. Pour chaque case voisine d'un de ces murs,
  // on découpe ses 3×3 cases en rectangles pleins ou vides, exactement comme la collision.
  const PENTE = [[-1,-1,1],[1,-1,0],[1,1,-1],[-1,1,0]];
  const decoupe = (c,r,pres,d,w,h)=>{
    const typ = (x,y)=>y<0||y>=h ? 1 : x<0||x>=w ? (y===0||y===h-1?1:0) : d[y*w+x], X=[c-1,c,c+1,c+2], Y=[r-1,r,r+1,r+2], obj=pres.slice();
    for(let y=r-1;y<=r+1;y++) for(let x=c-1;x<=c+1;x++){ const t=typ(x,y); if(t) obj.push([x,y,t]); }
    for(const o of pres) for(const k of [0,1]){ if(o[0]+k>c-1&&o[0]+k<c+2) X.push(o[0]+k); if(o[1]+k>r-1&&o[1]+k<r+2) Y.push(o[1]+k); }
    const net = l=>l.sort((a,b)=>a-b).filter((v,i)=>!i||v-l[i-1]>1e-4), x=net(X), y=net(Y), nx=x.length-1, ny=y.length-1, g=[], sorte=[], res=[];
    for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const mx=(x[i]+x[i+1])/2, my=(y[j]+y[j+1])/2; let s=0, brise=false, pentes=[];
      for(const o of obj){ if(mx<o[0]||mx>o[0]+1||my<o[1]||my>o[1]+1) continue; if(o[2]===1){ s=1; break; } if(o[2]===6) brise=true; else pentes.push(o); }
      if(s!==1){ if(pentes.length) s=pentes; else if(brise) s=4; } sorte.push(s); g.push(s.length ? 'p'+s.map(o=>obj.indexOf(o)).join() : ''+s); }
    const pris = new Uint8Array(nx*ny);
    for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const a=j*nx+i; if(pris[a]) continue; let L=1, H=1; while(i+L<nx&&!pris[a+L]&&g[a+L]===g[a]) L++;
      for(;j+H<ny;H++){ let ok=true; for(let z=0;z<L&&ok;z++) ok=!pris[a+H*nx+z]&&g[a+H*nx+z]===g[a]; if(!ok) break; } for(let v=0;v<H;v++) for(let z=0;z<L;z++) pris[a+v*nx+z]=1;
      const cx=(x[i]+x[i+L])/2, cy=(y[j]+y[j+H])/2, b=[cx,cy,(x[i+L]-x[i])/2,(y[j+H]-y[j])/2], s=sorte[a];
      if(s.length) s.forEach((o,n)=>{ const [px,py,k]=PENTE[o[2]-2]; res.push(...b,n?3:2,px*.70711,py*.70711,((cx-o[0])*px+(cy-o[1])*py+k)*.70711); }); else res.push(...b,s,0,0,0); }
    return res; };
  const decales = (l,d,w,h)=>{
    const signe = l.length ? w+'|'+l.map(o=>o.join()).join(';') : ''; if(signe===dSigne && (!l.length || gVieux && gVieux.length===d.length && gVieux.every((v,i)=>v===d[i]))) return; dSigne = signe;
    const cases = new Map(); for(const o of l) for(let y=Math.max(0,Math.floor(o[1]-1));y<Math.min(h,o[1]+2);y++) for(let x=Math.max(0,Math.floor(o[0]-1));x<Math.min(w,o[0]+2);x++) if(o[0]+1>x-1&&o[0]<x+2&&o[1]+1>y-1&&o[1]<y+2){ const k=y*w+x; if(cases.has(k)) cases.get(k).push(o); else cases.set(k,[o]); }
    dN = cases.size; if(!dN){ dMemo.clear(); return; }
    const memo = new Map(), listes = []; let n = w*h;
    for(const [k,pres] of cases){ const c=k%w, r=(k-c)/w; let cle=k+'|'+pres.map(o=>o.join()).join(';')+'|'; for(let y=Math.max(0,r-1);y<=Math.min(h-1,r+1);y++) for(let x=Math.max(0,c-1);x<=Math.min(w-1,c+1);x++) cle+=d[y*w+x];
      const v = dMemo.get(cle)||decoupe(c,r,pres,d,w,h); memo.set(cle,v); listes.push([k,n,v]); n += v.length/4; }
    dMemo = memo; const H=Math.ceil(n/1024), t=new Float32Array(1024*H*4); for(const [k,i,v] of listes){ t[k*4]=i; t[k*4+1]=v.length/8; t.set(v,i*4); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tDecale); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,1024,H,0,gl.RGBA,gl.FLOAT,t); };
  const cible = ()=>({t:tex(gl.LINEAR,gl.CLAMP_TO_EDGE),f:gl.createFramebuffer(),w:0,h:0});
  const taille = (c,w,h)=>{ w=Math.max(1,w|0); h=Math.max(1,h|0); if(c.w===w&&c.h===h) return; c.w=w; c.h=h; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,c.t);
    if(hdr) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null); else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,c.f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c.t,0); };
  const F = cible(), S = cible(), Y = cible(), L = [0,1,2].map(()=>[cible(),cible()]);
  const vers = c=>{ gl.bindFramebuffer(gl.FRAMEBUFFER,c?c.f:null); gl.viewport(0,0,c?c.w:canvas.width,c?c.h:canvas.height); };
  const lier = (q,k,t,i)=>{ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,t); gl.uniform1i(U(q,k),i); };
  const tri = ()=>gl.drawArrays(gl.TRIANGLES,0,3);
  // premier dessin d'un programme : la carte graphique finit de le calculer à ce moment-là (jusqu'à 0,3 s de gel).
  // On le fait donc d'avance, sur une image minuscule et invisible, un programme à la fois.
  const essai = cible(); let attente = null, voulus = [];
  const chauffe = (q,genre)=>{ if(q.chaud) return true;
    if(attente){ const r=gl.clientWaitSync(attente.s,gl.SYNC_FLUSH_COMMANDS_BIT,0); if(r===gl.TIMEOUT_EXPIRED) return false; gl.deleteSync(attente.s); attente.q.chaud=true; attente=null; if(q.chaud) return true; }
    taille(essai,4,4); gl.useProgram(q.p); for(let i=0;i<5;i++){ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,bruit); } vers(essai); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
    if(genre===1){ gl.bindVertexArray(vaoD); gl.bindBuffer(gl.ARRAY_BUFFER,bufD); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(11),gl.STREAM_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1); }
    else if(genre===2){ gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER,bufS); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(28),gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }
    else tri();
    gl.bindVertexArray(vao0); attente={q,s:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)}; gl.flush(); return false; };
  return {
    erreurs, gl,
    avance(){ return voulus.length ? voulus.reduce((a,[q])=>a+(q.chaud?1:q.ok?.6:0),0)/voulus.length : 1; },
    marque(){ const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0); gl.flush(); return ()=>perdu||gl.clientWaitSync(f,0,0)!==gl.TIMEOUT_EXPIRED; },   // tout ce qui est demandé est-il dessiné ?
    rate(){ return perdu || voulus.some(([q])=>q.ko); },
    preparer(noms,motifs,serpent,betes){ if(serpent) pSerp(); for(const b of betes||[]) pBete(b); for(const n of noms) if(SCENES[n]) decor(n); for(const m of motifs){ pMurs(m); pDang(m); } },
    // tout est-il compilé ? (rien ne bloque : en attendant, l'ancien affichage sert)
    pret(noms,motifs,serpent,betes){ if(perdu) return false; voulus=[]; for(const k in P) voulus.push([P[k],0]); for(const n of noms) if(SCENES[n]) voulus.push([decor(n),0]); for(const m of motifs) voulus.push([pMurs(m),0],[pDang(m),1]); if(serpent) voulus.push([pSerp(),2]); for(const b of betes||[]) voulus.push([pBete(b),2]);
      let ok=true; for(const [q] of voulus) ok=pret(q)&&ok; if(!ok) return false; for(const [q,g] of voulus) if(!chauffe(q,g)) return false; return true; },
    grille(d,w,h,xa,xb,horsCases){ gW=w; gH=h; const hc=horsCases||[]; decales(hc,d,w,h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tGrille); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,d);
      if(hc.length){ d=d.slice(); for(const o of hc){ const x=Math.round(o[0]), y=Math.round(o[1]); if(o[2]!==6&&x>=0&&x<w&&y>=0&&y<h&&(d[y*w+x]===0||d[y*w+x]===6||o[2]===1)) d[y*w+x]=o[2]; } }
      // profondeur dans les murs (distance au passage le plus proche), recalculée seulement si un mur a changé
      if(xa===undefined && gVieux && gVieux.length===d.length && gVieux.every((v,i)=>v===d[i])) return; gVieux = d.slice();
      if(xa===undefined || !gProf || gProf.length!==w*h){ gProf = new Uint8Array(w*h); xa = 0; xb = w-1; } else { xa = Math.max(0,xa-7); xb = Math.min(w-1,xb+7); }
      const q = gProf; for(let y=0;y<h;y++) for(let x=xa;x<=xb;x++){ if(d[y*w+x]===0 || d[y*w+x]===6){ q[y*w+x] = 0; continue; } let m = 64; for(let j=0;j<h;j++){ const dy=(j-y)*(j-y); if(dy>=m) continue; for(let i=Math.max(0,x-7);i<=Math.min(w-1,x+7);i++) if(d[j*w+i]!==1){ const e=dy+(i-x)*(i-x); if(e<m) m=e; } } q[y*w+x] = Math.min(255,Math.sqrt(m)/8*255); }
      gl.bindTexture(gl.TEXTURE_2D,tDist); gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,q); },
    // e : { jeu(canvas 2D), actes:[{x0,x1 (cases),s,a,b,c,motif,prog}], vue:[x,y,w,h en cases], t, defil, beat, look, ondes, flash, zoom, joueur, gris, vitesse }
    dessiner(e){
      const W=canvas.width, H=canvas.height, k=e.look; taille(F,W,H); taille(S,W,H);
      gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST);
      const bande = a=>{ const x0=Math.round((a.x0-1.8-e.vue[0])/e.vue[2]*W), x1=Math.round((a.x1+1.8-e.vue[0])/e.vue[2]*W); const g=Math.max(0,x0), d=Math.min(W,x1); if(d<=g) return false; gl.scissor(g,0,d-g,H); return true; };
      const asp=W/H; for(const a of e.actes) a.so = ASTRE[a.s](a.prog,e.t%3600);
      const te = e.terriers||[]; const commun = (q,a)=>{ gl.useProgram(q.p); gl.uniform1i(U(q,'uDn'),dN); if(dN) lier(q,'uDe',tDecale,5); gl.uniform1i(U(q,'uTn'),Math.min(10,te.length)); if(te.length) gl.uniform4fv(U(q,'uTr[0]'),new Float32Array(te.slice(0,10).flat())); gl.uniform2f(U(q,'uRes'),W,H); gl.uniform1f(U(q,'uT'),e.t%3600); gl.uniform1f(U(q,'uS'),e.defil); gl.uniform1f(U(q,'uBeat'),e.beat); gl.uniform1f(U(q,'uProg'),a.prog);
        gl.uniform4fv(U(q,'uV'),e.vue); gl.uniform2f(U(q,'uX'),a.x0,a.x1); gl.uniform2f(U(q,'uSo'),a.so[0],a.so[1]); gl.uniform3fv(U(q,'uA'),a.a); gl.uniform3fv(U(q,'uB'),a.b); gl.uniform3fv(U(q,'uC'),a.c); lier(q,'uN',bruit,0); };
      vers(F); for(const a of e.actes){ if(!bande(a)) continue; const q=decor(a.s); if(!pret(q)) continue; commun(q,a); gl.uniform1f(U(q,'uLum'),k.fond); tri(); }
      vers(S); for(const a of e.actes){ if(!bande(a)) continue; const q=pMurs(a.motif); commun(q,a); lier(q,'uG',tGrille,1); lier(q,'uF',F.t,2); gl.uniform2f(U(q,'uGS'),gW,gH); lier(q,'uDi',tDist,3); gl.uniform2f(U(q,'uSol'),e.vue[0]+(.5+a.so[0]/asp)*e.vue[2],e.vue[1]+(.5-a.so[1])*e.vue[3]); gl.uniform2f(U(q,'uJ'),e.jm[0],e.jm[1]); gl.uniform1f(U(q,'uJk'),e.jm[2]); gl.uniform1f(U(q,'uRel'),k.relief); gl.uniform1i(U(q,'uPat'),a.motif); gl.uniform1f(U(q,'uMur'),k.murs); gl.uniform1f(U(q,'uMotif'),k.motifs); gl.uniform1f(U(q,'uNeon'),k.neon); tri(); }
      gl.disable(gl.SCISSOR_TEST);
      // serpents géants : corps de la queue vers la tête, puis la tête
      if(e.serpents&&e.serpents.length&&pret(pSerp())){ const q=pSerp(); gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER,bufS); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
        for(const z of e.serpents){ const a=e.actes[z.acte]||e.actes[0]; commun(q,a); lier(q,'uG',tGrille,1); lier(q,'uF',F.t,2); gl.uniform2f(U(q,'uGS'),gW,gH); gl.uniform2f(U(q,'uSol'),e.vue[0]+(.5+a.so[0]/asp)*e.vue[2],e.vue[1]+(.5-a.so[1])*e.vue[3]); gl.uniform2f(U(q,'uJ'),e.jm[0],e.jm[1]); gl.uniform1f(U(q,'uJk'),e.jm[2]*.6);
          gl.uniform3fv(U(q,'vH'),a.h); gl.uniform1f(U(q,'uCache'),z.cache?1:0); gl.uniform4fv(U(q,'uTt'),z.tete); gl.uniform4fv(U(q,'uTp'),z.par);
          const d=[], bord=(t,s)=>d.push(t[0]+t[4]*t[3]*t[6]*s,t[1]+t[5]*t[3]*t[6]*s,t[2],t[6]*s,t[4],t[5],t[3]); for(let i=z.v.length-1;i>0;i--){ const m=z.v[i], n=z.v[i-1]; if(!m||!n) continue; bord(m,1); bord(m,-1); bord(n,1); bord(n,1); bord(m,-1); bord(n,-1); }
          if(d.length){ gl.uniform1f(U(q,'uTe'),0); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES,0,d.length/7); }
          const R=z.par[0]*3.2, x=z.tete[0], y=z.tete[1]; gl.uniform1f(U(q,'uTe'),1); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([[x-R,y-R],[x+R,y-R],[x-R,y+R],[x+R,y+R]].flatMap(v=>[...v,0,0,0,1,1])),gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }
        gl.disable(gl.BLEND); gl.bindVertexArray(vao0); }
      // créatures : mégalodon, pattes et corps de l'araignée, dans l'ordre reçu
      if(e.betes&&e.betes.length){ gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER,bufS); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
        for(const z of e.betes){ const q=pBete(z.k); if(!pret(q)) continue; const a=e.actes[z.acte]||e.actes[0]; commun(q,a); lier(q,'uG',tGrille,1); lier(q,'uF',F.t,2); gl.uniform2f(U(q,'uGS'),gW,gH); gl.uniform2f(U(q,'uSol'),e.vue[0]+(.5+a.so[0]/asp)*e.vue[2],e.vue[1]+(.5-a.so[1])*e.vue[3]); gl.uniform2f(U(q,'uJ'),e.jm[0],e.jm[1]); gl.uniform1f(U(q,'uJk'),e.jm[2]*.6);
          gl.uniform3fv(U(q,'vH'),z.h||a.h); gl.uniform1f(U(q,'uCache'),z.cache?1:0); gl.uniform4fv(U(q,'uTt'),z.tt); gl.uniform4fv(U(q,'uTp'),z.tp); gl.uniform4fv(U(q,'uEx'),z.ex||[0,0,0,0]); const seul=z.k==='corps'||z.k==='sang'; gl.uniform1f(U(q,'uTe'),seul?1:0);
          if(seul){ const R=z.tp[0]*(z.taille||3.5), x=z.tt[0], y=z.tt[1]; gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([[x-R,y-R],[x+R,y-R],[x-R,y+R],[x+R,y+R]].flatMap(v=>[...v,0,0,0,1,1])),gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); continue; }
          const d=[]; for(const t of z.v) for(const s of [1,-1]) d.push(t[0]+t[4]*t[3]*t[6]*s,t[1]+t[5]*t[3]*t[6]*s,t[2],t[6]*s,t[4],t[5],t[3]); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP,0,d.length/7); }
        gl.disable(gl.BLEND); gl.bindVertexArray(vao0); }
      // obstacles en volume (11 nombres chacun), acte par acte
      { gl.bindVertexArray(vaoD); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
        e.actes.forEach((a,i)=>{ const l=e.dangers[i]; if(!l||!l.length) return; const q=pDang(a.motif); commun(q,a); lier(q,'uG',tGrille,1); lier(q,'uF',F.t,2); gl.uniform2f(U(q,'uGS'),gW,gH); gl.uniform2f(U(q,'uSol'),e.vue[0]+(.5+a.so[0]/asp)*e.vue[2],e.vue[1]+(.5-a.so[1])*e.vue[3]); gl.uniform2f(U(q,'uJ'),e.jm[0],e.jm[1]); gl.uniform1f(U(q,'uJk'),e.jm[2]); gl.uniform1i(U(q,'uPat'),a.motif); gl.uniform1f(U(q,'uCache'),e.cache?1:0);
          gl.bindBuffer(gl.ARRAY_BUFFER,bufD); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(l),gl.STREAM_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,l.length/11); });
        gl.disable(gl.BLEND); gl.bindVertexArray(vao0); }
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
      gl.uniform1f(U(q,'uT'),e.t%3600); gl.uniform1f(U(q,'uBloom'),k.lumiere*.62); gl.uniform1f(U(q,'uDoux'),e.doux||0); gl.uniform1f(U(q,'uAb'),k.prisme); gl.uniform1f(U(q,'uVi'),k.vignette); gl.uniform1f(U(q,'uGr'),k.grain); gl.uniform1f(U(q,'uZoom'),e.zoom); gl.uniform1f(U(q,'uRo'),e.roulis||0); gl.uniform1f(U(q,'uGris'),e.gris); gl.uniform1f(U(q,'uVit'),e.vitesse);
      gl.uniform2fv(U(q,'uP'),e.joueur); gl.uniform2fv(U(q,'uSe'),e.secousse||[0,0]); const on=new Float32Array(12); e.ondes.slice(-3).forEach((w,i)=>on.set(w,i*4)); gl.uniform4fv(U(q,'uOn[0]'),on); gl.uniform4fv(U(q,'uFl'),e.flash); tri();
    }
  };
}
window.Spectacle = { creer, NOMS, BASE, rgb, SCENES:Object.keys(SCENES) };
})();
