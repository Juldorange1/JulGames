"""python planche.py [maîtres…] : fabrique les planches de poses. Avec --essai IMAGE : seulement trois poses, éclairées comme dans le jeu, pour juger.
   Chaque maître donne deux images : <k>.c = couleurs, <k>.d = relief (pente en x à gauche, pente en y à droite ; dessous, à demi-taille : hauteur, lueur, brillance)."""
import sys, os, io, base64
from multiprocessing import Pool
from modeles import *
NM = 10; POSES = [(i * TAU / NM, 0, 0) for i in range(NM)] + [(0, .3, 0), (0, .6, 0), (0, .85, 0), (0, 1, 0), (0, 0, .55), (0, 0, 1)]
def une(q): k, p, a, c = q; s = Scene(BOX[k]); MOD[k](s, p, a, c); return s.rendre(**LUM.get(k, {}))
def eclaire(R, ang=-.7, dehors=.5):
    """même calcul que la carte graphique (js/sculptures.js), pour l'aperçu"""
    c = R['c']; K = c[..., :3] ** 2.2; nx, ny = R['nx'] * 2 - 1, R['ny'] * 2 - 1; nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, .02, 1)); L = np.array([cos(ang), sin(ang), .62]); L /= np.linalg.norm(L); H = R['h'] * 1.8; om = np.zeros_like(H); hy = np.hypot(L[0], L[1])
    for i in range(1, 15): t = i * .055; om = np.maximum(om, np.clip((decal(H, int(L[0] / hy * t * PX / 2), int(L[1] / hy * t * PX / 2)) - H - t * L[2] / hy - .03) * 6, 0, 1))
    om = 1 - .8 * om; d = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1) * om; h = L + (0, 0, 1); h /= np.linalg.norm(h); g = R['g']; sp = np.clip(nx * h[0] + ny * h[1] + nz * h[2], 0, 1) ** (6 + 70 * g) * g * om; fr = (1 - nz) ** 2 * np.clip(-(nx * L[0] + ny * L[1]) + .1, 0, 1)
    I = K * (np.array([.24, .27, .36]) + np.array([2.2, 1.85, 1.42]) * d[..., None]) + sp[..., None] * np.array([1.5, 1.3, 1.]) * (.25 + K) + fr[..., None] * np.array([.10, .14, .24]) * (.3 + K * 2) + K * R['e'][..., None] * 2.2
    return np.dstack([np.clip(I / (1 + I * .28), 0, 1) ** (1 / 2.2), c[..., 3]])
im8 = lambda a: Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255))
def feuille(L, z=1):
    h, w = L[0].shape[:2]; F = np.zeros((h * 4, w * 4) + L[0].shape[2:])
    for i, f in enumerate(L): F[i // 4 * h:i // 4 * h + h, i % 4 * w:i % 4 * w + w] = f
    return F
def uri(im, q, **o): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5, **o); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
if __name__ == '__main__':
    A = sys.argv[1:]; essai = None
    if '--essai' in A: i = A.index('--essai'); essai = A[i + 1]; A = A[:i] + A[i + 2:]
    K = A or list(MOD); P = [POSES[1], POSES[13], POSES[15]] if essai else POSES
    with Pool(8) as po: R = po.map(une, [(k, *q) for k in K for q in P], 1)
    if essai:
        W = 460; H = 400; im = Image.new('RGB', (W * 3, H * len(K)), (46, 44, 50))
        for i, r in enumerate(R): r = im8(eclaire(r)); z = min(W / r.width, H / r.height); r = r.resize((int(r.width * z), int(r.height * z)), Image.LANCZOS); im.paste(r, (i % 3 * W + (W - r.width) // 2, i // 3 * H + (H - r.height) // 2), r)
        im.save(essai); print(im.size)
    else:
        for j, k in enumerate(K):
            F = R[j * 16:j * 16 + 16]; h, w = F[0]['c'].shape[:2]; f = {q: feuille([r[q] for r in F]) for q in F[0]}; demi = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4; bas = np.hstack([demi(f['h']), demi(f['e']), demi(f['g']), np.zeros((h * 2, w * 2))])
            D = np.vstack([np.hstack([f['nx'], f['ny']]), bas]); t = "Sculptures.recu('%s', [%s], %d, %d, '%s', '%s');\n" % (k, ', '.join('%g' % v for v in BOX[k]), w, h, uri(im8(f['c']), 80, alpha_quality=80), uri(im8(D), 62)); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../img/%s.js' % k), 'w').write(t); print(k, w, h, D.shape, len(t) // 1024, 'Ko')
