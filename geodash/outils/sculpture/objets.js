// rocher lancé par Béhémoth, mine et méduse des profondeurs : silhouette = cercle (et cornes) de la collision
const { bruit, fbm, H, cl, ss, mix, cap, un, norme } = require('./moteur.js');
module.exports = function(P){
  const LR = { amb:[.5,.45,.55], l:[{d:norme([-.6,.65,.6]),c:[4.2,3.3,2.4],ombre:true}], contre:[{d:[.9,-.3],c:[1.6,.7,.25]}] }, LM = { amb:[.22,.32,.42], l:[{d:norme([-.35,.8,.55]),c:[1.6,2.3,2.5],ombre:true},{d:norme([.5,-.3,.8]),c:[.3,.4,.5]}], contre:[{d:[-.2,.9],c:[.3,1,1.2]},{d:[.3,-.9],c:[.2,.5,.8]}] };
  if(P.k==='roc'){
    const facettes=[]; let s=5; const al=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; for(let i=0;i<26;i++){ const a=al()*6.283,c=al()*2-1,q=Math.sqrt(1-c*c); facettes.push([Math.cos(a)*q,Math.sin(a)*q,c,.90+.07*al()]); }
    const map=(x,y,z)=>{ let d=H(x,y,z)-1; for(const f of facettes) d=Math.max(d,x*f[0]+y*f[1]+z*f[2]-Math.max(f[3],.955-.35*Math.abs(f[2])*.0)); const b=H(x,y); return d-.035*(fbm(x*3,y*3,z*3)-.5)*ss(1,.75,b); };
    const matiere=(x,y,z,n)=>{ const e=.012,g=(a,b,c)=>fbm(a*5,b*5,c*5),g0=g(x,y,z),N=norme([n[0]-(g(x+e,y,z)-g0)/e*.17,n[1]-(g(x,y+e,z)-g0)/e*.17,n[2]-(g(x,y,z+e)-g0)/e*.17]),fi=Math.pow(1-Math.abs(2*fbm(x*1.5+4,y*1.5,z*1.5)-1.0),14),k=.45+1.1*fbm(x*4,y*4,z*4); return {c:[.105*k,.088*k,.078*k],n:N,em:[.95*fi,.27*fi,.04*fi],spec:.05,dur:18,bord:.5}; };
    return {map,matiere,pas:.8,prof:1.6,cam:{x:0,y:0,larg:2.02,dist:12,ortho:true},lum:LR};
  }
  // mine : boule R=1, huit cornes (bout à 1,34) ; dessinée de face
  const C=[]; for(let i=0;i<8;i++){ const a=i/8*2*Math.PI; C.push([Math.cos(a),Math.sin(a),0]); } for(const [a,b] of [[.5,.35],[-.45,.5],[.05,-.6]]) C.push(norme([a,b,.8]));
  let m=0; const map=(x,y,z)=>{ let d=H(x,y,z)-.985; m=0; const j=Math.abs(y+.10*z)-.10; if(j<.03) d=Math.max(d,-(.03-Math.abs(j)));  let c=1e9; for(const q of C) c=Math.min(c,cap(x,y,z,[q[0]*.9,q[1]*.9,q[2]*.9],[q[0]*1.26,q[1]*1.26,q[2]*1.26],.105,.075)); if(c<d) m=1; for(const q of C){ const b=H(x-q[0]*.98,y-q[1]*.98,z-q[2]*.98)-.16; if(b<d) d=un(d,b,.05); } return Math.min(d,c); };
  const matiere=(x,y,z,n)=>{ map(x,y,z); const ro=fbm(x*3,y*3,z*3),al=ss(.42,.60,ro+.2*(bruit(x*9,y*9,z*9)-.5)),e=.012,g=(a,b,c)=>fbm(a*8,b*8,c*8),g0=g(x,y,z),N=norme([n[0]-(g(x+e,y,z)-g0)/e*.07,n[1]-(g(x,y+e,z)-g0)/e*.07,n[2]-(g(x,y,z+e)-g0)/e*.07]); if(m===1){ const r=H(x,y,z),b=ss(1.18,1.24,r); return {c:[.10,.08,.06],n:N,em:[1.5*b,.16*b,.06*b],spec:.3,dur:40,bord:.5}; } return {c:[mix(.045,.17,al),mix(.06,.070,al),mix(.07,.035,al)].map(v=>v*(.6+.8*ro)),n:N,spec:mix(.22,.04,al),dur:30,bord:.7}; };
  return {map,matiere,pas:.8,prof:1.8,cam:{x:0,y:0,larg:2.72,dist:12,ortho:true},lum:LM};
};
