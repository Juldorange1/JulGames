# range les images dans des planches WebP (données dans un .js : utilisable aussi en file://) et extrait les contours
import sys,json,base64,io
from PIL import Image
import numpy as np
qui,tmp,out,J=sys.argv[1],sys.argv[2],sys.argv[3],json.loads(sys.argv[4])
res={}
for nom,W,H,n in J:
    col=max(1,min(n,2600//W)); lig=(n+col-1)//col; P=Image.new('RGBA',(W*col,H*lig)); cont=[]
    for i in range(n):
        a=Image.frombytes('RGBA',(W,H),open(f'{tmp}/{qui}_{nom}_{i}.rgba','rb').read())
        # couleur étalée sous les bords transparents : aucun liseré sombre
        m=np.array(a).astype(float); al=m[...,3]>8; rgb=m[...,:3].copy(); ok=al.copy()
        for _ in range(6):
            s=np.zeros_like(rgb); c=np.zeros(ok.shape)
            for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
                r=np.roll(ok,(dy,dx),(0,1)); s+=np.roll(rgb,(dy,dx),(0,1))*r[...,None]; c+=r
            q=(~ok)&(c>0); rgb[q]=s[q]/c[q][:,None]; ok|=q
        m[...,:3]=rgb; a=Image.fromarray(m.astype('uint8'),'RGBA'); P.paste(a,(i%col*W,i//col*H))
        if nom in('mord','nage','bras'):   # tranches : trapèzes qui suivent la silhouette
            A=m[...,3]; V=(nom=='bras'); A=A.T if V else A; L=A.shape[1]; pas=14; tr=[]
            def runs(x):
                v=A[:,min(L-1,x)]>110; e=np.flatnonzero(np.diff(np.r_[0,v.astype(int),0])); return [(int(p),int(q)) for p,q in zip(e[::2],e[1::2]) if q-p>3]
            for x in range(0,L,pas):
                x2=min(L-1,x+pas); r1,r2=runs(x),runs(x2); pris=set()
                for p,q in r1:
                    for k,(u,v) in enumerate(r2):
                        if min(q,v)-max(p,u)>0: tr+=[x,p,q,x2,u,v]; pris.add(k)
            cont.append(tr)
    b=io.BytesIO(); P.save(b,'WEBP',quality=84,alpha_quality=92,method=6)
    res[nom]={'W':W,'H':H,'n':n,'col':col,'img':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()}
    if cont: json.dump(cont,open(f'{tmp}/contour_{nom}.json','w'),separators=(',',':'))
    print(nom,P.size,len(b.getvalue())//1024,'Ko', [len(c)//6 for c in cont][:3])
open(out,'w').write('// images calculées par outils/sculpture (node tout.js '+qui+')\n(window.BossImages=window.BossImages||{}).'+qui+'='+json.dumps(res,separators=(',',':'))+';\n')
