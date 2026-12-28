"""python planche.py [maîtres…] : fabrique les planches de poses. Avec --essai DOSSIER : seulement trois poses, pour juger."""
import sys, os, io, base64
from multiprocessing import Pool
from modeles import *
POSES = [(i * TAU / 8, 0, 0) for i in range(8)] + [(0, .35, 0), (0, .7, 0), (0, 1, 0), (0, 0, 1)]
def une(q):
    k, p, a, c = q; s = Scene(BOX[k]); MOD[k](s, p, a, c); return s.rendre(**LUM.get(k, {}))
if __name__ == '__main__':
    A = sys.argv[1:]; essai = None
    if '--essai' in A: i = A.index('--essai'); essai = A[i + 1]; A = A[:i] + A[i + 2:]
    K = A or list(MOD); P = [POSES[1], POSES[10], POSES[11]] if essai else POSES
    with Pool(6) as po: R = po.map(une, [(k, *q) for k in K for q in P], 1)
    if essai:
        W = 460; H = 400; im = Image.new('RGB', (W * 3, H * len(K)), (70, 74, 84))
        for i, r in enumerate(R): z = min(W / r.width, H / r.height); r = r.resize((int(r.width * z), int(r.height * z)), Image.LANCZOS); im.paste(r, (i % 3 * W + (W - r.width) // 2, i // 3 * H + (H - r.height) // 2), r)
        im.save(essai); print(im.size)
    else:
        for j, k in enumerate(K):
            F = R[j * 12:j * 12 + 12]; w, h = F[0].size; im = Image.new('RGBA', (w * 4, h * 3))
            for i, f in enumerate(F): im.paste(f, (i % 4 * w, i // 4 * h))
            b = io.BytesIO(); im.save(b, 'WEBP', quality=86, method=5, alpha_quality=90); os.makedirs(os.path.join(os.path.dirname(__file__), '../../img'), exist_ok=True)
            t = "Sculptures.recu('%s', [%s], %d, %d, 'data:image/webp;base64,%s');\n" % (k, ', '.join('%g' % v for v in BOX[k]), w, h, base64.b64encode(b.getvalue()).decode()); open(os.path.join(os.path.dirname(__file__), '../../img/%s.js' % k), 'w').write(t); print(k, w, h, len(t) // 1024, 'Ko')
