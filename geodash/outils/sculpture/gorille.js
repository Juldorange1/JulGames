// Béhémoth : buste de gorille. Pose : souffle, gueule (0-1), tete:[haut/bas, gauche/droite], g/d : bras [coude, poignet], mal, feu
const { bruit, fbm, H, cl, ss, mix, ell, cap, boite, un, moins, roty, norme } = require('./moteur.js');
module.exports = function(P){
  P = Object.assign({souffle:0, gueule:0, tete:[0,0], g:[[-3.5,-3.1,0.3],[-2.9,-4.8,1.5]], d:[[3.5,-3.1,0.3],[2.9,-4.8,1.5]], mal:0, corps:0, dy:0}, P||{});
  const so = P.souffle, pit = P.tete[0], yaw = P.tete[1], cp=Math.cos(pit), sp=Math.sin(pit), ja = P.gueule*0.62, cj=Math.cos(ja), sj=Math.sin(ja);
  const TY = -0.35+so*0.07+P.dy, TZ = 1.05, GT = 1.42;   // place de la tête
  let mat = 0;   // 0 poil, 1 peau, 2 œil, 3 dent, 4 bouche
  const teteLoc = (x,y,z)=>{ y = (y-TY)/GT; z = (z-TZ)/GT; x /= GT; const [a,c] = roty(x,z,yaw); const y2 = y*cp-c*sp, z2 = y*sp+c*cp; return [a,y2,z2]; };
  const machoire = (x,y,z)=>{ const py=-0.12,pz=0.0, b=y-py,c=z-pz; return [x, py+b*cj-c*sj*-1, pz+c*cj-b*sj]; };
  function tete(x,y,z){
    const ax = Math.abs(x); let m = 0;
    let d = ell(x,y-.35,z+.15,.80,.80,.92);
    d = un(d, ell(x,y-.92,z+.35,.34,.36,.72), .5);               // crête
    d = un(d, ell(ax-.60,y+.02,z-.10,.34,.60,.52), .30);           // muscles des joues
    d = un(d, cap(ax,y,z,[0,.245,.86],[.52,.36,.60],.15,.16), .10); // arcade
    d = un(d, ell(ax-.36,y+.16,z-.60,.26,.22,.28), .16);           // pommettes
    d = un(d, ell(x,y+.40,z-.70,.50,.36,.48), .18);                // museau
    d = un(d, ell(ax-.87,y-.12,z+.12,.07,.20,.15), .06);           // oreilles
    const froncé = 0.035*P.gueule; d = un(d, cap(x,y,z,[0,.22,.82],[0,-.02,1.04],.10,.13), .10);
    d = un(d, ell(ax-.175,y+.085-froncé,z-1.04,.165,.125,.15), .05);    // ailes du nez
    d = moins(d, ell(ax-.165,y+.125-froncé,z-1.19,.085,.062,.13), .03); // narines
    d = moins(d, ell(ax-.30,y-.09,z-.90,.15,.085,.16), .07);        // orbites
    // mâchoire du bas, qui pivote
    const [jx,jy,jz] = machoire(x,y,z), jax = Math.abs(jx);
    let mb = ell(jx,jy+.70,jz-.56,.43,.22,.44); mb = un(mb, ell(jax-.52,jy+.42,jz-.12,.22,.40,.42), .22); mb = un(mb, ell(jx,jy+.82,jz-.80,.26,.14,.16), .12);
    // bouche : creux entre les deux
    const creux = Math.max(ell(x,y+.60+.14*P.gueule,z-.80,.385,.035+.34*P.gueule,.62), -(z-.15));
    let hautd = moins(d, creux, .05), basd = moins(mb, creux, .05);
    let r = un(hautd, basd, P.gueule>.02 ? .05 : .035);
    if(P.gueule<.15) r = moins(r, Math.max(ell(x,y+.655-.07*ax*ax*4,z-.80,.46,.016,.5),-(z-.3)), .03);
    m = creux<.035 && P.gueule>.05 ? 4 : 1;
    // dents
    if(P.gueule>.05){
      const dent = (px,py,pz,l,w,s,jaw)=>{ const [a,b,c] = jaw ? [jax,jy,jz] : [ax,y,z]; const q = cl((py-b)*s/l,0,1), e = H(a-px,c-pz+.10*q*s*0)-w*(1-q*.82); const t = Math.max(e, -(py+.04*s-b)*s*1, ((py-b)*s-l)); return t*0.75; };
      let t = dent(.265,-.55,1.02,.34,.075,1,false); for(const [q,k] of [[.05,1.13],[.155,1.10]]) t = Math.min(t, boite(ax-q,y+.60,z-k,.044,.075,.03,.02));
      t = Math.min(t, dent(.225,-.66,.93,.30,.07,-1,true)); for(const [q,k] of [[.05,.965],[.145,.95]]) t = Math.min(t, boite(jax-q,jy+.60,jz-k,.04,.07,.028,.02));
      const la = ell(jx,jy+.66+.05*jz,jz-.50,.22,.09,.42); if(la<r){ r = la; m = 4.5; }
      if(t<r){ r = t; m = 3; }
    }
    // yeux
    const oe = H(ax-.29,y-.085,z-.765)-.118; const pa = moins(H(ax-.29,y-.09,z-.765)-.142, Math.max(Math.abs(y-.070-(ax-.29)*.42)-(.050*(1-P.mal*.95)),-(z-.765)), .015);
    if(oe<r){ r = oe; m = 2; } if(pa<r){ r = un(r,pa,.02); m = 1; }
    return [r,m];
  }
  function main(x,y,z,c,p){ // poing fermé au bout de l'avant-bras c→p
    const u = norme([p[0]-c[0],p[1]-c[1],p[2]-c[2]]), s = p[0]<0?-1:1; let w = norme([u[1]*0-u[2]*0.2, u[2]*s-0, -u[1]*s]); w = norme([-u[2]*.0+Math.abs(u[1])*1, -u[0]*Math.sign(u[1]||1), 0.25]); const k = u[0]*w[0]+u[1]*w[1]+u[2]*w[2]; w = norme([w[0]-u[0]*k,w[1]-u[1]*k,w[2]-u[2]*k]); const v = [u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    const q = [x-p[0],y-p[1],z-p[2]], a = q[0]*w[0]+q[1]*w[1]+q[2]*w[2], b = q[0]*u[0]+q[1]*u[1]+q[2]*u[2], e0 = q[0]*v[0]+q[1]*v[1]+q[2]*v[2], e = v[2]<0?-e0:e0;
    const G=1.28; if(H(a,b-.35,e)>2) return H(a,b-.35,e)-1.5; return G*poing(a/G,b/G,e/G); }
  function poing(a,b,e){
    let d = boite(a,b-.35,e,.46,.36,.30,.2);
    for(let i=0;i<4;i++){ const t = (i-1.5)*.235; d = un(d, cap(a,b,e,[t,.52,-.05],[t,.66,.20],.135,.14), .05); d = un(d, cap(a,b,e,[t,.66,.20],[t,.36,.40],.13,.12), .04); }
    return un(d, cap(a,b,e,[-.44,.15,.22],[.02,.22,.50],.14,.12), .06);
  }
  const ep = s=>[s*2.25,-1.35+so*0.06,-.25];
  function map(x,y,z){
    y -= P.corps;
    let d = 1e9, m = 0;
    const ax = Math.abs(x);
    // tronc
    let t = ell(x,y+2.8,z+.55,2.25+so*.05,2.1,1.2+so*.06);
    t = un(t, ell(x,y+.65,z+.75,1.7,1.15,.95), .6);
    t = un(t, ell(ax-.95,y+2.2,z-.10-so*.06,1.10,.88,.68), .28);
    t = un(t, ell(x,y+4.4,z+.1,1.85,1.9,1.2), .5);
    d = t;
    for(const s of [-1,1]){ const b = s<0?P.g:P.d, e = ep(s), c = b[0], p = b[1];
      if(x*s<-1.2 && p[0]*s>0) continue;
      let a = ell(x-e[0],y-e[1],z-e[2],1.12,1.08,1.0); a = un(a, cap(x,y,z,e,c,.86,.62), .3); a = un(a, cap(x,y,z,c,p,.74,.44), .22);
      const f = main(x,y,z,c,p); const md = un(a,f,.16); if(md<d){ m = f<a+.05 ? 1 : 0; } d = un(d, md, .22); }
    const [hx,hy,hz] = teteLoc(x,y,z); const hd = H(hx,hy,hz); if(hd>=2.4) d = Math.min(d,(hd-1.9)*GT); else { let [h,hm] = tete(hx,hy,hz); h *= GT; if(h<d) m = hm; d = un(d,h,.18); }
    mat = m;
    // épaisseur du poil (seulement près de la surface)
    if(d<.25 && (m===0 || m===1)){ const f = poil(x,y,z,hx,hy,hz,m); if(f>.01){ const w = bruit(x*2,y*2,z*2)*2.5; d -= f*(.07*bruit(x*6+w,y*2,z*6)+.075*bruit(x*15+w*2,y*3.4,z*15)+.035*bruit(x*34+w*3,y*7,z*34)); } }
    return d;
  }
  // où y a-t-il du poil ? (visage, torse et mains nus)
  function poil(x,y,z,hx,hy,hz,m){
    if(H(hx,hy,hz)<1.75 && hy<1.6){ const f = H(hx/.70,(hy+.16)/.74)+(hz<.2?(.2-hz)*1.6:0); const r = ss(.92,1.18,f+(bruit(hx*9,hy*9,hz*9)-.5)*.18); if(hy>-.95 || hz<.2) return r; }
    if(m===1) return 0;
    const ax = Math.abs(x), pec = H((ax-.85)/1.05,(y+2.15)/.84); return (z>0 ? ss(.80,1.12,pec+(bruit(x*8,y*8,z*8)-.5)*.2) : 1);
  }
  function matiere(x,y,z,n){
    map(x,y,z); const m = mat; y -= P.corps; const [hx,hy,hz] = teteLoc(x,y,z);
    if(m===2){ const a = Math.abs(hx)-.275, b = hy-.075, r = H(a,b); const ir = r<.062, pu = r<.026; const fe = P.feu||0; return {c: pu?[.01,.008,.005]: ir?[.75,.32,.05]:[.50,.42,.33], em: ir&&!pu?[.55+.9*fe,.20+.28*fe,.02]:[.02+.4*fe*(r<.1),.01+.1*fe*(r<.1),0], spec:.5, dur:90, bord:.1}; }
    if(m===3){ const k = .8+.2*bruit(x*9,y*22,z*9); return {c:[.80*k,.72*k,.52*k], spec:.12, dur:50, bord:.3}; }
    if(m===4.5) return {c:[.42,.10,.10], spec:.12, dur:30, bord:.1};
    if(m===4) return {c:[.16,.035,.035], spec:.08, dur:30, bord:.1};
    const f = poil(x,y,z,hx,hy,hz,m);
    // peau : cuir gris sombre, rides et pores
    const ri = 1-Math.abs(2*bruit(x*3.2,y*9,z*3.2)-1), po = fbm(x*9,y*9,z*9), e=.012, g = (a,b,c)=>fbm(a*11,b*15,c*11)+.35*Math.pow(1-Math.abs(2*bruit(a*4.5,b*11,c*4.5)-1),4);
    const g0 = g(x,y,z); let N = norme([n[0]-(g(x+e,y,z)-g0)/e*.055,n[1]-(g(x,y+e,z)-g0)/e*.055,n[2]-(g(x,y,z+e)-g0)/e*.055]);
    const pk = .55+.8*po-.25*Math.pow(ri,6); const peau = [.042*pk,.034*pk,.035*pk];
    if(f<.04) return {c:peau, n:N, ng:n, spec:.045, dur:22, bord:.5};
    // poil : mèches, reflets, dos argenté sur les épaules
    const w = bruit(x*2,y*2,z*2)*2.2, me = bruit(x*26+w*3,y*5+w,z*26), fin = bruit(x*70+w*6,y*9,z*70); const q = .15+1.5*me*me+.9*fin*fin;
    const ar = ss(1.5,2.3,Math.abs(x)+(y+1.4)*.35)*.8+ss(.9,1.4,hy)*.25; const base = [mix(.016,.070,ar),mix(.013,.068,ar),mix(.015,.076,ar)].map(v=>v*q);
    const Np = norme([n[0]+(me-.5)*.9+(fin-.5)*.6,n[1]+(fin-.5)*.25,n[2]+.15]);
    const k = cl(f,0,1); return {c:[0,1,2].map(i=>mix(peau[i],base[i],k)), n:norme([0,1,2].map(i=>mix(N[i],Np[i],k))), poil:true, ng:n, spec:mix(.045,.012,k), dur:mix(22,10,k), bord:mix(.55,1.25,k)};
  }
  return { map, matiere, pas:.72, prof:4.2, cam:P.cam||{x:0,y:-1.75,larg:9,dist:17},
    lum:{ amb:[.55,.50,.62], l:[{d:norme([-.62,.72,.62]),c:[5.2,4.1,2.9],ombre:true},{d:norme([.7,.1,.6]),c:[.75,.85,1.3]}], contre:[{d:[-.8,.6],c:[2.6,1.25,.45]},{d:[.95,.25],c:[.5,1.0,1.9]}] } };
};
