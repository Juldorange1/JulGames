"""python planche.py [maîtres…] : fabrique les planches de poses. Avec --essai IMAGE : seulement trois poses, éclairées comme dans le jeu, pour juger.
   Chaque maître donne deux images : <k>.c = couleurs, <k>.d = relief (pente en x à gauche, pente en y à droite ; dessous, à demi-taille : hauteur, lueur, brillance)."""
import sys, os, io, base64
from multiprocessing import Pool
from modeles import *
from abysses import *
NM = 10; POSES = [(i * TAU / NM, 0, 0) for i in range(NM)] + [(0, .4, 0), (0, .75, 0), (0, 1, 0), (0, .5, .22), (0, .2, .6), (0, 0, 1)]
# passages d'une pose à la suivante : la marche, la préparation, le coup, puis le retour
PAS = [(i, (i + 1) % NM) for i in range(NM)] + [(0, 10), (10, 11), (11, 12), (12, 13), (13, 14), (14, 15), (13, 0)]  # le retour repasse à l'envers par les poses du coup
def une(q):
    k, p, a, c = q; s = Scene(BOX[k]); s.mv = MOUV[k](p, a, c) if k in MOUV else None; MOD[k](s, p, a, c); R = s.rendre(**LUM.get(k, {}))
    if k == 'serpent': h, w = R['c'].shape[:2]; x = BOX[k][0] + np.arange(w) * 2 / PX; R['c'][..., 3] *= np.maximum(liss(x, -1.3, -.6)[None], liss(np.abs(BOX[k][2] + np.arange(h) * 2 / PX), .84, .9)[:, None])  # la nuque se fond dans le corps
    return R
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
    if 'corps' in A or not A:  # le corps du Léviathan : une seule longue bande
        r = une(('corps', 0, 0, 0)); h, w = r['c'].shape[:2]; D = np.vstack([r['nx'], r['ny'], r['e'], r['g']]); t = "Sculptures.recu('corps', [%s], %d, %d, '%s', '%s');\n" % (', '.join('%g' % v for v in BOX['corps']), w, h, uri(im8(r['c']), 82, alpha_quality=80), uri(im8(D), 66))
        if essai: im8(eclaire(r)).save(essai + '.corps.png')
        else: open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../img/corps.js'), 'w').write(t); print('corps', w, h, len(t) // 1024, 'Ko')
        A = [k for k in A if k != 'corps']
        if not A and len(sys.argv) > 1: sys.exit()
    K = A or [k for k in MOD if k != 'corps']; P = [POSES[1], POSES[12], POSES[15]] if essai else POSES
    with Pool(8) as po: R = po.map(une, [(k, *q) for k in K for q in P], 1)
    if essai:
        W = 460; H = 400; im = Image.new('RGB', (W * 3, H * len(K)), (46, 44, 50))
        for i, r in enumerate(R): r = im8(eclaire(r)); z = min(W / r.width, H / r.height); r = r.resize((int(r.width * z), int(r.height * z)), Image.LANCZOS); im.paste(r, (i % 3 * W + (W - r.width) // 2, i // 3 * H + (H - r.height) // 2), r)
        im.save(essai); print(im.size)
    else:
        po2 = Pool(8)
        for j, k in enumerate(K):
            F = R[j * 16:j * 16 + 16]; h, w = F[0]['c'].shape[:2]; bo = [max(max(r['c'][0, :, 3].max(), r['c'][-1, :, 3].max()), max(r['c'][:, 0, 3].max(), r['c'][:, -1, 3].max())) for r in F]; print(k, 'poses coupées :', [n for n, v in enumerate(bo) if v > .3]); f = {q: feuille([r[q] for r in F]) for q in ('c', 'nx', 'ny', 'h', 'e', 'g')}; demi = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4; bas = np.hstack([demi(f['h']), demi(f['e']), demi(f['g']), np.zeros((h * 2, w * 2))])
            # mouvement de chaque point entre deux poses : le jeu fait glisser les images l'une vers l'autre au lieu de les superposer
            V = po2.starmap(flot, [(F[i], F[j]) for i, j in PAS] + [(F[j], F[i]) for i, j in PAS]); RG = max(.01, max(np.abs(v).max() for v in V)); vh, vw = V[0].shape[:2]; G = np.full((vh * 8, vw * 10), 128 / 255)
            for i, v in enumerate(V): n = i % 17; X, Y = n % 5 * vw, (i // 17) * vh * 4 + n // 5 * vh; G[Y:Y + vh, X:X + vw] = 128 / 255 + v[..., 0] / RG * 127 / 255; G[Y:Y + vh, X + vw * 5:X + vw * 6] = 128 / 255 + v[..., 1] / RG * 127 / 255
            D = np.vstack([np.hstack([f['nx'], f['ny']]), bas]); t = "Sculptures.recu('%s', [%s], %d, %d, '%s', '%s', '%s', %.4f);\n" % (k, ', '.join('%g' % v for v in BOX[k]), w, h, uri(im8(f['c']), 80, alpha_quality=80), uri(im8(D), 62), uri(im8(G), 72), RG); open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../img/%s.js' % k), 'w').write(t); print(k, w, h, D.shape, G.shape, round(RG, 2), len(t) // 1024, 'Ko')
