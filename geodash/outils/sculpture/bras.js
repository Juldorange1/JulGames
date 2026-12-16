// poing du gorille vu de face, avant-bras vers le haut (le coup vient du haut) ; largeur utile 2,4 unités
const { bruit, fbm, H, cl, ss, mix, ell, cap, boite, un, norme } = require('./moteur.js');
module.exports = function(){
  let mat=0; const V=-1.05;
  function map(x,y,z){
    let d = boite(x,y+.02,z,1.02,.80,.62,.40); // paume
    for(let i=0;i<4;i++){ const t=(i-1.5)*.50; d = un(d, cap(x,y,z,[t,-.38,-.15],[t,-.72,.28],.30,.31), .07); d = un(d, cap(x,y,z,[t,-.72,.28],[t,-.02,.66],.29,.25), .06); d = un(d, cap(x,y,z,[t,-.02,.66],[t,.26,.46],.24,.2), .05); }
    d = un(d, cap(x,y,z,[-.98,.35,.30],[-.62,.02,.86],.27,.25), .08); d = un(d, cap(x,y,z,[-.62,.02,.86],[.12,.06,1.02],.24,.20), .06);
    const bx = cap(x,y,z*.9,[0,.85,-.05],[.0,8.5,-.2],.74,1.12); const p = bx<d+.1; d = un(d,bx,.35); mat = ss(.75,1.5,y+.28*(bruit(x*6,y*3,z*6)-.5));
    if(d<.25 && mat>.01){ const w=bruit(x*2,y*2,z*2)*2.5; d -= mat*(.06*bruit(x*7+w,y*2,z*7)+.07*bruit(x*16+w*2,y*3.2,z*16)+.03*bruit(x*36+w*3,y*7,z*36)); }
    return d;
  }
  function matiere(x,y,z,n){
    map(x,y,z); const f=mat, e=.012, g=(a,b,c)=>fbm(a*8,b*10,c*8)+.45*Math.pow(1-Math.abs(2*bruit(a*3.2,b*8,c*3.2)-1),5), g0=g(x,y,z);
    const N=norme([n[0]-(g(x+e,y,z)-g0)/e*.07,n[1]-(g(x,y+e,z)-g0)/e*.07,n[2]-(g(x,y,z+e)-g0)/e*.07]), po=fbm(x*9,y*9,z*9), pk=.5+.95*po, jo=ss(-.45,-.85,y)*.5; const peau=[(.050+jo*.03)*pk,(.041+jo*.022)*pk,(.042+jo*.018)*pk];
    if(f<.02) return {c:peau,n:N,spec:.05,dur:20,bord:.6};
    const w=bruit(x*2,y*2,z*2)*2.2, me=bruit(x*24+w*3,y*4.5+w,z*24), fin=bruit(x*66+w*6,y*9,z*66), q=.15+1.5*me*me+.9*fin*fin, ar=.35+.4*ss(1,5,y); const b=[mix(.016,.070,ar)*q,mix(.013,.068,ar)*q,mix(.015,.076,ar)*q];
    const Np=norme([n[0]+(me-.5)*.9+(fin-.5)*.6,n[1]+(fin-.5)*.25,n[2]+.15]); return {c:[0,1,2].map(i=>mix(peau[i],b[i],f)),n:norme([0,1,2].map(i=>mix(N[i],Np[i],f))),poil:true,spec:.015,dur:10,bord:1.1};
  }
  return { map, matiere, pas:.72, prof:3, cam:{x:0,y:2.0,larg:2.56,dist:20,ortho:true}, lum:{ amb:[.6,.52,.6], l:[{d:norme([-.62,.45,.72]),c:[3.2,2.6,2.0],ombre:true},{d:norme([.7,-.2,.6]),c:[.75,.85,1.3]}], contre:[{d:[-.9,.2],c:[2.4,1.2,.45]},{d:[.95,-.2],c:[.5,1.0,1.9]}] } };
};
