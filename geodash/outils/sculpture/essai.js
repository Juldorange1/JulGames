// aperçu : node essai.js modele W H AA sortie pose1.json…   (toutes les poses côte à côte)
const M=require('./moteur.js'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{ const [,,mod,W,H,AA,out,...ps]=process.argv,t=Date.now(); const tr=ps.map((p,i)=>({modele:mod+'.js',pose:JSON.parse(p),W:+W,H:+H,AA:+AA,sortie:out+'.'+i+'.rgba'})); await M.rendre(tr);
 execFileSync('python',['-c',`import sys;from PIL import Image;W,H=${W},${H};n=${ps.length};o=Image.new('RGB',(W*n,H),(52,58,74))
for i in range(n):
  a=Image.frombytes('RGBA',(W,H),open(sys.argv[1]+'.%d.rgba'%i,'rb').read());o.paste(a,(W*i,0),a)
o.save(sys.argv[1]+'.png')`,out]); console.log((Date.now()-t)/1000,'s'); })();
