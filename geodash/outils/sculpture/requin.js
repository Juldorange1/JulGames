// Léviathan : requin blanc géant, de profil. Pose : phase (nage), gueule (0-1), cap (0 = vers la droite, PI = vers la gauche)
const { bruit, fbm, H, cl, ss, mix, ell, cap, boite, un, moins, roty, norme } = require('./moteur.js');
const interp = (T,x)=>{ if(x<=T[0][0]) return T[0][1]; for(let i=1;i<T.length;i++) if(x<=T[i][0]){ const a=T[i-1],b=T[i],p=T[i-2]||a,n=T[i+1]||b,t=(x-a[0])/(b[0]-a[0]),h=b[0]-a[0]; const m0=(b[1]-p[1])/(b[0]-p[0])*h,m1=(n[1]-a[1])/(n[0]-a[0])*h; return a[1]*(1+2*t)*(1-t)*(1-t)+m0*t*(1-t)*(1-t)+b[1]*t*t*(3-2*t)+m1*t*t*(t-1); } return T[T.length-1][1]; };
const HT = [[-4.3,.13],[-3.6,.20],[-2.5,.50],[-1,.98],[.6,1.24],[2,1.16],[3.2,.92],[4.2,.60],[4.9,.26],[5.15,.04]], CY = [[-4.3,.10],[-2.5,.05],[0,0],[2,-.02],[3.2,.06],[4.2,.22],[5.15,.34]];
const poly2 = (P,x,y)=>{ let d=1e9,s=1; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[i],b=P[j],ex=b[0]-a[0],ey=b[1]-a[1],wx=x-a[0],wy=y-a[1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1); d=Math.min(d,H(wx-ex*t,wy-ey*t)); const c1=y>=a[1],c2=y<b[1],c3=ex*wy>ey*wx; if((c1&&c2&&c3)||(!c1&&!c2&&!c3)) s=-s; } return s*d; };
const rond = P=>{ for(let k=0;k<2;k++) P = P.flatMap((a,i)=>{ const b = P[(i+1)%P.length]; return [[a[0]*.78+b[0]*.22,a[1]*.78+b[1]*.22],[a[0]*.22+b[0]*.78,a[1]*.22+b[1]*.78]]; }); return P; };
const DORS = rond([[1.35,.95],[.95,1.55],[.42,2.35],[.12,2.50],[.02,2.30],[-.02,1.75],[-.22,1.30],[-.50,1.0],[.2,.7]]);
const QUEUE = rond([[-3.7,.22],[-4.25,.62],[-4.95,1.70],[-5.45,2.15],[-5.40,1.75],[-5.02,.85],[-4.78,.22],[-4.95,-.35],[-5.28,-1.15],[-5.30,-1.50],[-4.85,-1.22],[-4.20,-.38],[-3.7,-.04]]);
const PECT = rond([[0,0],[-.35,-.75],[-.95,-1.85],[-1.35,-2.35],[-1.48,-2.30],[-1.35,-1.65],[-1.20,-.80],[-1.15,.05]]);
module.exports = function(P){
  P = Object.assign({phase:0, gueule:0, cap:0}, P||{}); let mat = 0;
  const A = P.gueule*0.66, ca=Math.cos(A), sa=Math.sin(A), up = P.gueule*0.20, cu=Math.cos(up), su=Math.sin(up), amp = P.amp===undefined?1:P.amp;
  const onde = x=>{ const q = Math.max(0,1.6-x)/5.5; return amp*1.15*q*q*Math.sin(P.phase+x*0.75)+amp*.05*Math.sin(P.phase+x*.75); };
  const corps = (x,y,z)=>{ const X = cl(x,-4.3,5.15), h = interp(HT,X), c = interp(CY,X), w = h*(.80+.06*ss(2,4.2,X))+.01, yy = y-c, e = X>2.2 ? ss(2.2,4.6,X) : 0; // museau : plat dessous
    const k = H(yy/(yy<0?h*(1-.18*e):h),z/w), d2 = (k-1)*Math.min(h,w)*.92; return x===X ? d2 : H(Math.max(d2,0),x-X)+Math.min(d2,0)*0; };
  const PV = [2.75,-.30];   // charnière de la mâchoire
  function map(X,Y,Z){
    let [x,z] = roty(X,Z,-P.cap), y = Y; z -= onde(x); const az = Math.abs(z); let m = 0;
    if(P.gueule>0 && x>1.5){ /* la tête se relève un peu */ const k = ss(1.5,3,x), a = up*k, c = Math.cos(a), s = Math.sin(a), dx = x-2, dy = y; x = 2+dx*c+dy*s; y = dy*c-dx*s; }
    let d = corps(x,y,z);
    // ouïes
    if(x>1.0 && x<2.6 && d<.3) for(let i=0;i<5;i++){ const gx = 1.45+i*.20+(y+.1)*.14; d = moins(d, Math.max(Math.abs(x-gx)-.018,Math.abs(y+.10)-.50+.03*i,.0)-.0, .05)*1; }
    // gueule : fente ou grand creux sous le museau
    if(x>2 && d<1.6){
      const fente = y+.36-.17*(x-2.75)-(az*az)*.12; // ligne des lèvres
      const g = P.gueule; let haut = d, bas = d;
      haut = moins(haut, Math.max(-(-fente), 0)*0+Math.max(fente*1, 2.62-x, -1), .03); // tout ce qui est sous la lèvre du haut
      haut = Math.max(d, -fente-.0, 0>1?0:-1e9); if(x<2.75) haut = d;
      // bas : on tourne le point autour de la charnière
      const bx = x-PV[0], by = y-PV[1], lx = PV[0]+bx*ca-by*sa, ly = PV[1]+by*ca+bx*sa, db = corps(lx,ly,z), f2 = ly+.36-.17*(lx-2.75)-(az*az)*.12+.035;
      bas = Math.max(db, f2, 2.45-lx);
      const creuxH = Math.max(corps(x,y,z)+.13, fente-.34*Math.min(1,g*3+.05), 2.95-x), creuxB = Math.max(db+.10, -(f2+.30), 2.95-lx);
      if(g>.03){ haut = moins(haut, creuxH, .03); bas = moins(bas, creuxB, .03); }
      d = x<2.75 ? un(d,bas,.012*ss(2.74,2.6,x)+.0005) : Math.min(haut,bas); if(d===bas || bas<haut) m = 5;
      if(g>.03){ if(Math.max(creuxH)<.03 && m!==5 || creuxB<.03 && m===5) m = 4;
        // dents : deux rangées de triangles le long des lèvres
        const r = (px,py,s,dc,L,dec,fin)=>{ const pas=.135, id=Math.round((px-dec)/pas), u=px-dec-id*pas; if(px<3.0 || px>(fin||4.78)) return 1e9; const l=L*(.75+.5*Math.sin(id*12.9)*.3)*ss(2.8,3.4,px), v=py*s; return Math.max(Math.abs(dc+.075+v*.05)-.028, (Math.abs(u)-(.072*(1-v/l)))*.85, -v-.05, v-l)*.8; };
        let t = r(x,-(fente),1,d>1e8?0:corps(x,y,z),.27,0); t = Math.min(t, r(x,-(fente)+.02,1,corps(x,y,z)+.10,.21,.07));
        let t2 = r(lx,f2,1,db,.24,.06,4.5); t2 = Math.min(t2, r(lx,f2+.02,1,db+.10,.19,0,4.4)); t = Math.min(t,t2);
        if(t<d){ d = t; m = 3; } }
    }
    // nageoires
    const f1 = H(Math.max(poly2(DORS,x,y),0),0), ep = (q,e0,e1,lim)=>e0+(e1-e0)*cl(q/lim,0,1);
    const nag = (pd,zz,e)=>{ const a = pd+.05, b = Math.abs(zz)-e; return (Math.min(Math.max(a,b),0)+H(Math.max(a,0),Math.max(b,0)))-.045; };
    if(m===0 || m===5){
      let n = nag(poly2(DORS,x,y), z, .10*(1-ss(.9,2.5,y))); d = un(d,n,.16);
      n = nag(poly2(QUEUE,x,y), z, .07*(1-ss(.2,2.2,Math.abs(y)))+.005); d = un(d,n,.16);
      n = nag(poly2([[-2.0,.45],[-2.45,.82],[-2.62,.80],[-2.60,.50],[-2.4,.3]],x,y), z, .03); d = un(d,n,.06);
      n = nag(poly2([[-2.3,-.3],[-2.75,-.72],[-2.92,-.70],[-2.85,-.40],[-2.7,-.2]],x,y), z, .03); d = un(d,n,.06);
      // pectorales : écartées vers le bas, une de chaque côté
      const px = x-1.75, py = y+.62, pz = az-.62, t = .72, v = py*Math.cos(t)-pz*Math.sin(t), w = py*Math.sin(t)+pz*Math.cos(t); n = nag(poly2(PECT,px,v), w, .085*(1-ss(0,2.3,-v))+.004); d = un(d,n,.18);
      const qx = x+1.25, qy = y+.68, qz = az-.35, qv = qy*Math.cos(t)-qz*Math.sin(t), qw = qy*Math.sin(t)+qz*Math.cos(t); n = nag(poly2([[0,0],[-.45,-.62],[-.62,-.62],[-.55,0]],qx,qv), qw, .03); d = un(d,n,.08);
    }
    // œil
    const oe = H((x-3.72),(y-.42),az-.545)-.115; if(oe<d){ d = oe; m = 2; } else if(d<.2 && m!==3) d = un(d, H(x-3.70,y-.52,az-.50)-.12, .10);
    mat = m; gx0 = x; gy0 = y; gz0 = z; return d;
  }
  let gx0=0,gy0=0,gz0=0;
  function matiere(X,Y,Z,n){
    map(X,Y,Z); const m = mat, x = gx0, y = gy0, z = gz0;
    if(m===2) return {c:[.012,.012,.015], em:H(x-3.80,y-.42)<.055?[1.3,.30,.05]:[.10,.012,.004], spec:.9, dur:90, bord:.2};
    if(m===3){ const k=.85+.15*bruit(x*20,y*20,z*20); return {c:[.80*k,.78*k,.68*k], spec:.15, dur:50, bord:.25}; }
    const creux = m===4; if(creux){ const k=.6+.6*fbm(x*5,y*9,z*5); return {c:[.34*k,.055*k,.06*k], spec:.10, dur:26, bord:.15}; }
    const a = fbm(x*1.1,y*2.2,z*2), limite = -.12+.50*(a-.5)+.16*(bruit(x*5,y*5,z*5)-.5)-(x>2.8?.10:0), v = ss(limite+.07,limite-.09,y-interp(CY,cl(x,-4.3,5.15))*.8);
    const g = (p,q,r)=>fbm(p*16,q*22,r*16), e=.012, g0=g(x,y,z); // peau rugueuse
    let N = norme([n[0]-(g(x+e,y,z)-g0)/e*.020, n[1]-(g(x,y+e,z)-g0)/e*.020, n[2]]);
    // cicatrices
    let ci = 0; for(const [ax,ay,bx,by] of [[2.9,.62,2.35,.22],[3.0,.45,2.45,.05],[.3,.75,-.45,.15],[.5,.55,-.25,-.02],[-1.6,.4,-2.1,.12],[4.4,.45,4.05,.20],[1.0,-.05,.55,-.35]]){ const ex=bx-ax,ey=by-ay,t=cl(((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey),0,1); ci=Math.max(ci,ss(.035,.008,H(x-ax-ex*t,y-ay-ey*t)+.012*(bruit(x*14,y*14,0)-.5))); }
    const t = .65+.7*fbm(x*2.6,y*3.2,z*3), fin = .85+.3*bruit(x*42,y*42,z*42), dos = [.030*t*fin,.050*t*fin,.066*t*fin], ve = [.36*(.8+.3*a),.38*(.8+.3*a),.37*(.8+.3*a)]; let c = [0,1,2].map(i=>mix(dos[i],ve[i],v)); c = c.map((q,i)=>mix(q,[.30,.22,.21][i],ci*.75*(1-v*.5)));
    // reflets de la surface qui dansent sur le dos
    const k = Math.pow(1-Math.abs(2*fbm(x*1.6+3,z*1.6+y*.5,P.phase*.12)-1.04),9)*Math.max(0,n[1]);
    return {c, n:N, em:[.10*k,.30*k,.34*k], spec:.065, dur:26, bord:.75};
  }
  return { map, matiere, pas:.62, prof:6.4, cam:P.cam||{x:0,y:.15,larg:11.2,dist:24,ortho:true},
    lum:{ amb:[.20,.30,.40], l:[{d:norme([.28,.86,.50]),c:[1.15,1.75,1.9],ombre:true},{d:norme([.4,-.2,.9]),c:[.20,.30,.38]}], contre:[{d:[-.2,.95],c:[.45,1.5,1.8]},{d:[.2,-.9],c:[.10,.35,.55]}] } };
};
