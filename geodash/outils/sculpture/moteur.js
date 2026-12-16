// Petit sculpteur 3D (sans navigateur) : calcule les images des deux boss à partir de formes mathématiques.
// usage : node moteur.js MODELE IMAGE.rgba largeur hauteur '{"pose":…}' [finesse]   (ou une liste de travaux en JSON, voir tout.js)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), os = require('os');
// ---- bruit ----
const N3 = new Float32Array(1<<18); { let s = 7; for(let i=0;i<N3.length;i++){ s = (s+0x6D2B79F5)|0; let t = Math.imul(s^(s>>>15),1|s); t = (t+Math.imul(t^(t>>>7),61|t))^t; N3[i] = ((t^(t>>>14))>>>0)/4294967296; } }
function bruit(x,y,z){ const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z); let a=x-i,b=y-j,c=z-k; a=a*a*(3-2*a); b=b*b*(3-2*b); c=c*c*(3-2*c);
  const h=(i,j,k)=>N3[((i&63)<<12)|((j&63)<<6)|(k&63)], l=(p,q,t)=>p+(q-p)*t;
  return l(l(l(h(i,j,k),h(i+1,j,k),a),l(h(i,j+1,k),h(i+1,j+1,k),a),b),l(l(h(i,j,k+1),h(i+1,j,k+1),a),l(h(i,j+1,k+1),h(i+1,j+1,k+1),a),b),c); }
const fbm = (x,y,z)=>0.5*bruit(x,y,z)+0.25*bruit(x*2.1+5,y*2.1,z*2.1)+0.14*bruit(x*4.3,y*4.3+9,z*4.3)+0.08*bruit(x*8.7,y*8.7,z*8.7+3);
// ---- formes ----
const H = Math.hypot, cl = (x,a,b)=>x<a?a:x>b?b:x, ss = (a,b,x)=>{ x = cl((x-a)/(b-a),0,1); return x*x*(3-2*x); }, mix = (a,b,k)=>a+(b-a)*k;
const ell = (x,y,z,a,b,c)=>{ const k0 = H(x/a,y/b,z/c); if(k0>3) return (k0-1)*Math.min(a,b,c); const k1 = H(x/(a*a),y/(b*b),z/(c*c)); return k1<1e-6 ? -Math.min(a,b,c) : k0*(k0-1)/k1; };
const cap = (x,y,z,A,B,r1,r2)=>{ const bx=B[0]-A[0],by=B[1]-A[1],bz=B[2]-A[2],px=x-A[0],py=y-A[1],pz=z-A[2]; const t = cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1); return H(px-bx*t,py-by*t,pz-bz*t)-(r1+(r2-r1)*t); };
const boite = (x,y,z,a,b,c,r)=>{ const p=Math.abs(x)-a+r,q=Math.abs(y)-b+r,s=Math.abs(z)-c+r; return H(Math.max(p,0),Math.max(q,0),Math.max(s,0))+Math.min(Math.max(p,q,s),0)-r; };
const un = (a,b,k)=>{ const h = Math.max(k-Math.abs(a-b),0)/k; return Math.min(a,b)-h*h*k*0.25; };
const moins = (a,b,k)=>{ const h = Math.max(k-Math.abs(-b-a),0)/k; return Math.max(a,-b)+h*h*k*0.25; };
const roty = (x,z,a)=>[x*Math.cos(a)+z*Math.sin(a), z*Math.cos(a)-x*Math.sin(a)];
const norme = v=>{ const l = H(...v)||1; return [v[0]/l,v[1]/l,v[2]/l]; };
module.exports = { bruit, fbm, H, cl, ss, mix, ell, cap, boite, un, moins, roty, norme };
// ---- une image : caméra de face (perspective légère), 4 rayons par pixel ----
// modèle : { map(x,y,z) → distance, matiere(x,y,z,n) → {c:[r,g,b], rug, spec, em}, cam:{x,y,larg,dist}, borne(y,x) }
function ligne(M, W, HH, y, AA){
  const out = new Uint8Array(W*4), C = M.cam, map = M.map, e = 0.004*C.larg/4, hh = C.larg*HH/W, D = C.dist;
  const L = M.lum, prof = M.prof||C.larg*0.6;
  for(let x=0;x<W;x++){
    let r=0,g=0,b=0,al=0;
    for(let s=0;s<AA*AA;s++){
      const u = ((x+((s%AA)+0.5)/AA)/W-0.5)*C.larg, v = (0.5-(y+(Math.floor(s/AA)+0.5)/AA)/HH)*hh;
      let dx=C.ortho?0:u, dy=C.ortho?0:v, dz=-D; { const l=H(dx,dy,dz); dx/=l;dy/=l;dz/=l; }
      const ox=C.x+(C.ortho?u:0), oy=C.y+(C.ortho?v:0), oz=D; let t=D-prof, ok=false, d=1; const tm=D+prof; let near=1e9;
      for(let i=0;i<110 && t<tm;i++){ d = map(ox+dx*t,oy+dy*t,oz+dz*t); if(d<e*0.35){ ok=true; break; } t += d*(M.pas||0.8); }
      if(!ok) continue;
      const px=ox+dx*t,py=oy+dy*t,pz=oz+dz*t;
      let nx=map(px+e,py-e,pz-e),ny=map(px-e,py-e,pz+e),nz=map(px-e,py+e,pz-e),nw=map(px+e,py+e,pz+e);
      let n=norme([nx-ny-nz+nw,-nx-ny+nz+nw,-nx+ny-nz+nw]);
      const m=M.matiere(px,py,pz,n), ng=n; n=m.n||n;
      let ao=1; { let q=1; for(const k of [0.05,0.12,0.26,0.5]){ const h=k*C.larg/5; ao-=q*Math.max(0,h-map(px+n[0]*h,py+n[1]*h,pz+n[2]*h))/h*0.42; q*=0.75; } ao=cl(ao,0.08,1); }
      let cr=m.c[0]*L.amb[0]*ao,cg=m.c[1]*L.amb[1]*ao,cb=m.c[2]*L.amb[2]*ao;
      for(const l of L.l){
        const nl=n[0]*l.d[0]+n[1]*l.d[1]+n[2]*l.d[2]; let om=1; const k=m.poil?Math.max(0,nl*0.75+0.25):Math.max(0,nl);
        if(k>0 && l.ombre){ let tt=0.06*C.larg/4; for(let i=0;i<26 && tt<C.larg*0.6;i++){ const h=map(px+n[0]*e*3+l.d[0]*tt,py+n[1]*e*3+l.d[1]*tt,pz+n[2]*e*3+l.d[2]*tt); om=Math.min(om,9*h/tt); if(om<0.02){ om=0; break; } tt+=cl(h,0.03*C.larg/4,0.4); } om=cl(om,0,1); }
        const hv=norme([l.d[0]-dx,l.d[1]-dy,l.d[2]-dz]), sp=Math.pow(Math.max(0,n[0]*hv[0]+n[1]*hv[1]+n[2]*hv[2]),m.dur||20)*(m.spec||0.1);
        const a=om*(l.ombre?1:ao); cr+=a*l.c[0]*(m.c[0]*k+sp); cg+=a*l.c[1]*(m.c[1]*k+sp); cb+=a*l.c[2]*(m.c[2]*k+sp);
      }
      const fr=Math.pow(1-Math.max(0,-(ng[0]*dx+ng[1]*dy+ng[2]*dz)*.7-(n[0]*dx+n[1]*dy+n[2]*dz)*.3),3)*(m.bord===undefined?1:m.bord); // contre-jour
      for(const l of L.contre){ const k=fr*cl(0.2+ng[0]*l.d[0]+ng[1]*l.d[1],0,1.1)*(0.4+0.6*ao); cr+=l.c[0]*k; cg+=l.c[1]*k; cb+=l.c[2]*k; }
      if(m.em){ cr+=m.em[0]; cg+=m.em[1]; cb+=m.em[2]; }
      const tn=q=>{ q=q*1.0; return Math.pow(cl(q*(2.51*q+0.03)/(q*(2.43*q+0.59)+0.14),0,1),1/2.2); };
      r+=tn(cr); g+=tn(cg); b+=tn(cb); al++;
    }
    if(al){ const i=x*4; out[i]=r/al*255; out[i+1]=g/al*255; out[i+2]=b/al*255; out[i+3]=al/(AA*AA)*255; }
  }
  return out;
}
module.exports.rendre = async function(travaux){   // [{modele,pose,W,H,AA,sortie}]
  const n = Math.max(2, os.cpus().length-2), file = []; travaux.forEach((t,i)=>{ t.buf = Buffer.alloc(t.W*t.H*4); t.reste = t.H; for(let y=0;y<t.H;y+=8) file.push([i,y]); });
  await Promise.all(Array.from({length:n},()=>new Promise((ok,ko)=>{
    const w = new Worker(__filename, {workerData:{travaux:travaux.map(({modele,pose,W,H,AA})=>({modele,pose,W,H,AA}))}});
    const go = ()=>{ const q = file.shift(); if(!q){ w.terminate(); ok(); } else w.postMessage(q); };
    w.on('message',([i,y,l])=>{ const t = travaux[i]; l.forEach((a,k)=>Buffer.from(a.buffer).copy(t.buf,(y+k)*t.W*4)); go(); }); w.on('error',ko); go(); })));
  for(const t of travaux) fs.writeFileSync(t.sortie, t.buf);
};
if(!isMainThread){ const cache = {}; parentPort.on('message',([i,y])=>{ const t = workerData.travaux[i], M = cache[i] || (cache[i] = require('./'+t.modele)(t.pose)), l = []; for(let k=0;k<8 && y+k<t.H;k++) l.push(ligne(M,t.W,t.H,y+k,t.AA)); parentPort.postMessage([i,y,l]); }); }
