"""Atelier de sculpture des maîtres : chaque créature est modelée en relief (vue de dessus), puis éclairée,
ombrée et couverte de poils, d'écailles ou de métal. Résultat : une planche de 16 poses par maître.
Unités : 1 = rayon du maître. x vers l'avant, y sur le côté, z vers le haut."""
import numpy as np
from PIL import Image, ImageDraw
PX = 168            # finesse de travail (pixels par rayon), réduite de moitié à la fin
rs = np.random.RandomState
TAU = np.pi * 2
def _bruit(n, seed, oct=5, base=4):
    r = rs(seed); T = np.zeros((n, n)); a = 1
    for o in range(oct):
        m = base * 2 ** o; g = r.rand(m, m); x = np.arange(n) * m / n; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); j = (i + 1) % m
        A = g[np.ix_(i, i)] * (1 - f)[None] + g[np.ix_(i, j)] * f[None]; B = g[np.ix_(j, i)] * (1 - f)[None] + g[np.ix_(j, j)] * f[None]
        T += a * (A * (1 - f)[:, None] + B * f[:, None]); a *= .55
    T -= T.min(); return T / T.max()
N = 512; FB = _bruit(N, 1); FB2 = _bruit(N, 2, 4, 16); GR = _bruit(N, 3, 3, 64)
def tex(T, u, v, e=1.): return T[(np.asarray(v * e * 200).astype(int)) % N, (np.asarray(u * e * 200).astype(int)) % N]
def C(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
def lerp(a, b, t): return a + (b - a) * t
def liss(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Mat:
    """matière : couleur sombre, claire, relief, brillance, poils"""
    def __init__(s, a, b, grain='peau', rel=.02, bri=.15, dur=14, poil=None, e=1., lum=0, ech=.13):
        s.a, s.b, s.grain, s.rel, s.bri, s.dur, s.poil, s.e, s.lum, s.ech = C(a), C(b), grain, rel, bri, dur, poil, e, lum, ech
    def faire(s, u, v, g):
        u = u + g * .37; n = tex(FB, u, v, s.e); m = tex(FB2, u, v, s.e); k = n * .65 + m * .35; b = (m - .5) * .6 + (n - .5) * .4
        if s.grain == 'ecaille':
            S = s.ech; su = u / S; r0 = np.floor(su); fu = su - r0
            def col(r): w = v / S + .5 * (r % 2); return w - np.floor(w) - .5, np.floor(w)
            fv, cv = col(r0); e = fu - 2.4 * fv * fv; w = e < 0; fv2, cv2 = col(r0 - 1); e2 = fu + 1 - 2.4 * fv2 * fv2
            q = np.where(w, e2, e); id_ = np.where(w, cv2 * 7 + (r0 - 1) * 13, cv * 7 + r0 * 13); q = np.clip(q, 0, 1.2)
            h = np.sin(id_ * 12.9898) * 43758.5453; h = h - np.floor(h); b = (1 - q) * 1.1 * np.clip(q * 9, 0, 1) - .4; k = np.clip(.25 + h * .35 + n * .45 - (q < .1) * .4, 0, 1)
        elif s.grain == 'pierre': c = np.abs(n - .5) * 2; f = np.clip(1 - c * 14, 0, 1); b = (m - .5) * 1.2 + (tex(GR, u, v) - .5) * .5 - f * 1.4; k = np.clip(k - f * .5, 0, 1)
        elif s.grain == 'metal': l = GR[(np.asarray(v * 200).astype(int)) % N, (np.asarray(u * 14).astype(int)) % N]; b = (l - .5) * .25 + (m - .5) * .25; k = np.clip(.3 + l * .35 + (n - .5) * .8, 0, 1)
        elif s.grain == 'os': b = (m - .5) * .5 + (GR[(np.asarray(v * 160).astype(int)) % N, (np.asarray(u * 30).astype(int)) % N] - .5) * .4; k = np.clip(n * .9 + .1, 0, 1)
        elif s.grain == 'tissu': b = (tex(GR, u, v, 1.6) - .5) * .5 + (n - .5) * .7
        elif s.grain == 'corne': b = np.sin(u * 60 + n * 3) * .35 + (m - .5) * .3; k = np.clip(n * .5 + .5 * liss(u, 0, 1), 0, 1)
        elif s.grain == 'peau': b = (tex(GR, u, v, 1.) - .5) * .55 + (n - .5) * .8 - np.clip(1 - np.abs(m - .5) * 26, 0, 1) * .3
        elif s.grain == 'lisse': b = b * .2
        return s.a[None] * (1 - k[:, None]) + s.b[None] * k[:, None], b * s.rel

class Scene:
    def __init__(s, box, seed=0):
        s.box = box; x0, x1, y0, y1 = box; s.w, s.h = int((x1 - x0) * PX), int((y1 - y0) * PX)
        s.X, s.Y = np.meshgrid(x0 + (np.arange(s.w) + .5) / PX, y0 + (np.arange(s.h) + .5) / PX)
        s.H = np.full((s.h, s.w), -9.); s.K = np.zeros((s.h, s.w, 3)); s.G = np.zeros((s.h, s.w)); s.D = np.full((s.h, s.w), 10.); s.E = np.zeros((s.h, s.w, 3)); s.O = np.ones((s.h, s.w)); s.M = np.zeros((s.h, s.w)); s.g = seed; s.poils = []; s.halos = []; s.yeux = []; s.mv = None; s.I = np.full((s.h, s.w), -1, np.int32); s.pr = []
    def _w(s, z): return s.mv[0] * float(liss(z, s.mv[3], s.mv[4])), s.mv[1] * float(liss(z, s.mv[3], s.mv[4])), s.mv[2] * float(liss(z, s.mv[3], s.mv[4]))
    def _df(s, p, z=None):
        """tout ce qui est au-dessus des jambes pivote et avance avec le torse (s.mv : angle, avancée, écart, hauteurs du début et de la fin)"""
        if s.mv is None: return p
        if z is None: z = p[2] if len(p) > 2 else s.H[min(s.h - 1, max(0, int((p[1] - s.box[2]) * PX))), min(s.w - 1, max(0, int((p[0] - s.box[0]) * PX)))]
        t, dx, dy = s._w(z); c, d = np.cos(t), np.sin(t); return (p[0] * c - p[1] * d + dx, p[0] * d + p[1] * c + dy, *p[2:])
    def _bb(s, a, b, c, d):
        x0, _, y0, _ = s.box; i0 = max(0, int((a - x0) * PX) - 1); i1 = min(s.w, int((b - x0) * PX) + 2); j0 = max(0, int((c - y0) * PX) - 1); j1 = min(s.h, int((d - y0) * PX) + 2)
        return None if i1 <= i0 or j1 <= j0 else (slice(j0, j1), slice(i0, i1))
    def _pose(s, sl, m, h, u, v, mat, k, teinte=None):
        """fond en douceur la nouvelle matière dans ce qui est déjà là"""
        if not m.any(): return
        H = s.H[sl]; col, b = mat.faire(u[m], v[m], s.g); h = h[m] + b; o = H[m]; w = np.clip(.5 + .5 * (h - o) / k, 0, 1) if k > 0 else (h > o) * 1.
        if teinte is not None: col = col * teinte[m][:, None] if teinte.ndim == 2 else col * teinte
        H[m] = np.where(o < -5, h, lerp(o, h, w) + (k * w * (1 - w) if k > 0 else 0)); w = np.where(o < -5, 1, w); W = w[:, None]
        for A, V in ((s.K, col), (s.E, col * mat.lum)): Q = A[sl]; Q[m] = Q[m] * (1 - W) + V * W
        for A, V in ((s.G, mat.bri), (s.D, mat.dur), (s.M, 1. * (mat.grain == 'metal'))): Q = A[sl]; Q[m] = Q[m] * (1 - w) + V * w
        Q = s.O[sl]; Q[m] = lerp(Q[m], 1, w); Q = s.I[sl]; Q[m] = np.where(w > .5, len(s.pr) - 1, Q[m])
    def cap(s, a, b, ra, rb, mat, k=.05, plat=1., u0=0., teinte=None):
        """membre effilé d'un point à un autre"""
        a = s._df(a); b = s._df(b); s.pr.append(('c', *a[:2], *b[:2], ra, rb)); s.g += 1; ax, ay, az = a; bx, by, bz = b; R = max(ra, rb); sl = s._bb(min(ax, bx) - R, max(ax, bx) + R, min(ay, by) - R, max(ay, by) + R)
        if sl is None: return
        X, Y = s.X[sl], s.Y[sl]; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy + 1e-9; L = L2 ** .5; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / L2, 0, 1); px, py = X - ax - dx * t, Y - ay - dy * t
        r = ra + (rb - ra) * t; d2 = px * px + py * py; m = d2 < r * r; q = np.sqrt(np.clip(r * r - d2, 0, None)); h = az + (bz - az) * t + q * plat; sg = (px * -dy + py * dx) / L
        along = ((X - ax) * dx + (Y - ay) * dy) / L; s._pose(sl, m, h, along + u0, np.arcsin(np.clip(sg / np.maximum(r, 1e-6), -1, 1)) * r, mat, k, teinte)
        if mat.poil: s._poil(mat, s.g, a, b, ra, rb, plat, L)
    def _poil(s, mat, g, a, b, ra, rb, plat, L):
        d, l, c = mat.poil[:3]; n = int(d * (L + ra + rb) * (ra + rb) * 1.0); r = rs(g * 7 + 3); t = r.rand(n) * (1 + (ra + rb) / (L + .01) * .8) - (ra / (L + .01)) * .8; tc = np.clip(t, 0, 1); q = np.sin((r.rand(n) - .5) * 3.0); R = ra + (rb - ra) * tc
        nx, ny = -(b[1] - a[1]) / (L + 1e-6), (b[0] - a[0]) / (L + 1e-6); ex = (t - tc) * L; w = np.clip(1 - (ex / np.maximum(R, 1e-6)) ** 2, 0, 1) ** .5
        x = a[0] + (b[0] - a[0]) * t + nx * q * R * w; y = a[1] + (b[1] - a[1]) * t + ny * q * R * w; z = a[2] + (b[2] - a[2]) * tc + plat * R * np.sqrt(np.clip(1 - q * q, 0, 1)) * w
        sens = mat.poil[3] if len(mat.poil) > 3 else 1; an = np.arctan2((b[1] - a[1]) * sens, (b[0] - a[0]) * sens) if L > .03 else np.pi; an = an + q * .75 * sens + (r.rand(n) - .5) * .7
        s.poils.append((x, y, z, an, l * (.6 + .8 * r.rand(n)), r.rand(n), np.tile(C(c), (n, 1))))
    def tube(s, P, R, mat, k=.05, n=7, plat=1., teinte=None):
        """long membre souple passant par tous les points"""
        P = np.array(P, float); R = np.array(R, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []; rr = []
        for i in range(len(P) - 1):
            p0, p1, p2, p3 = Q[i:i + 4]
            for j in range(n): t = j / n; out.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)); rr.append(R[i] + (R[i + 1] - R[i]) * t)
        out.append(P[-1]); rr.append(R[-1]); u = 0; g = s.g
        for i in range(len(out) - 1): s.g = g; s.cap(out[i], out[i + 1], rr[i], rr[i + 1], mat, min(k, rr[i] * .4), plat, u, teinte); u += np.hypot(*(out[i + 1] - out[i])[:2]); s.g = g if not mat.poil else g + i
        s.g = g + 1; return out
    def ell(s, c, dim, mat, rot=0., k=.07, teinte=None, dens=1):
        """masse arrondie"""
        rot = rot + (s._w(c[2])[0] if s.mv else 0); c = s._df(c); s.pr.append(('e', c[0], c[1], rot, dim[0], dim[1])); s.g += 1; a, b, e = dim; R = max(a, b); sl = s._bb(c[0] - R, c[0] + R, c[1] - R, c[1] + R)
        if sl is None: return
        ca, sa = np.cos(rot), np.sin(rot); X, Y = s.X[sl] - c[0], s.Y[sl] - c[1]; u, v = X * ca + Y * sa, -X * sa + Y * ca; q = (u / a) ** 2 + (v / b) ** 2; m = q < 1; s._pose(sl, m, c[2] + e * np.sqrt(np.clip(1 - q, 0, 1)), u, v, mat, k, teinte)
        if mat.poil:
            d, l, co = mat.poil[:3]; n = int(d * a * b * 3.2 * dens); r = rs(s.g * 5 + 1); th = r.rand(n) * TAU; rr = np.sqrt(r.rand(n)) * .99; u, v = np.cos(th) * rr * a, np.sin(th) * rr * b
            s.poils.append((c[0] + u * ca - v * sa, c[1] + u * sa + v * ca, c[2] + e * np.sqrt(np.clip(1 - rr * rr, 0, 1)), rot + np.pi - v / b * .8 * (1 if (len(mat.poil) < 4 or mat.poil[3] > 0) else -1) + (r.rand(n) - .5) * .8, l * (.6 + .8 * r.rand(n)), r.rand(n), np.tile(C(co), (n, 1))))
    def plan(s, P, z, mat, biseau=.05, ep=.05, k=.0, rond=0, pli=None, teinte=None, rot=None):
        """plaque découpée : lame, aile, cape. z : hauteur, ou fonction de (x, y)"""
        s.g += 1; P = np.array(P, float); zc = float(np.mean(z(*[np.array([[v]]) for v in P.mean(0)]))) if callable(z) else z; P = np.array([s._df((*q, zc))[:2] for q in P]); s.pr.append(('p', P))
        if rond:
            Q = []; n = len(P)
            for i in range(n):
                p0, p1, p2, p3 = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
                for j in range(6): t = j / 6; Q.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
            P = np.array(Q)
        sl = s._bb(P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max())
        if sl is None: return
        X, Y = s.X[sl], s.Y[sl]; X0, Y0 = X, Y; im = Image.new('L', X.shape[::-1]); ImageDraw.Draw(im).polygon([((x - X[0, 0]) * PX, (y - Y[0, 0]) * PX) for x, y in P], fill=1); m = np.array(im) > 0
        w = max(1, int(biseau * PX)); b = np.clip((flou(np.pad(m * 1., w * 2), w) [w * 2:-w * 2, w * 2:-w * 2] - .5) * 2, 0, 1)
        if s.mv: t, ex, ey = s._w(zc); X, Y = (X - ex) * np.cos(t) + (Y - ey) * np.sin(t), -(X - ex) * np.sin(t) + (Y - ey) * np.cos(t)
        Z = z(X, Y) if callable(z) else np.full(X.shape, float(z)); Z = Z + ep * b
        if pli is not None: Z = Z + pli(X, Y)
        c, d = (np.cos(rot), np.sin(rot)) if rot is not None else (1, 0); T = teinte(X, Y) if callable(teinte) else teinte; s._pose(sl, m, Z, X * c + Y * d, -X * d + Y * c, mat, k, T)
    def creuse(s, c, dim, prof, rot=0., noir=.6):
        """orbite, gueule, fissure : enfonce la matière"""
        rot = rot + (s._w(1.)[0] if s.mv else 0); c = s._df(c); a, b = dim; R = max(a, b); sl = s._bb(c[0] - R, c[0] + R, c[1] - R, c[1] + R); ca, sa = np.cos(rot), np.sin(rot); X, Y = s.X[sl] - c[0], s.Y[sl] - c[1]; q = ((X * ca + Y * sa) / a) ** 2 + ((-X * sa + Y * ca) / b) ** 2; f = liss(1 - q, 0, .75) * (s.H[sl] > -5); s.H[sl] -= prof * f; s.K[sl] *= (1 - noir * f)[..., None]; s.O[sl] *= 1 - noir * f * .6
    def lueur(s, x, y, r, col, f=1.): x, y = s._df((x, y))[:2]; s.halos.append((x, y, r, C(col), f))
    def oeil(s, x, y, z, r, col, f=1., fente=1, halo=3.2):
        s.creuse((x, y), (r * 1.9, r * 1.5), .02, 0, .7); s.ell((x, y, z), (r, r, r * .7), Mat(col, col, 'lisse', 0, .9, 60, lum=.55 * f), k=.0)
        if fente: s.ell((x + r * .3, y, z + r * .5), (r * .5, r * .24, r * .3), Mat('#050203', '#0a0404', 'lisse', 0, 1.5, 60), k=0)
        s.lueur(x, y, r * halo, col, .2 * f); s.yeux.append((*s._df((x, y), z)[:2], r * 1.5))
    def rendre(s, vif=.56):
        """couleur (sans lumière dirigée), pente, hauteur, lueur et brillance : le jeu éclaire lui-même la créature avec ses lanternes"""
        M = s.H > -5; n1, n2, n3 = tex(FB, s.X, s.Y, 1.7), tex(FB2, s.X, s.Y, 1.3), tex(GR, s.X, s.Y, 2.2); u3 = tex(FB, s.Y, s.X, .55)
        metal = s.M; doux = 1 - .85 * metal; H = np.where(M, s.H + ((n3 - .5) * .009 + (n2 - .5) * .004 - np.clip(1 - np.abs(n1 - .5) * 30, 0, 1) * .006) * doux, 0.); H1 = flou(H, 1); gy, gx = np.gradient(H1); gx *= PX; gy *= PX; nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz
        ao = np.ones_like(H)
        for r, f in ((3, 2.6), (10, 2.0), (30, 1.2), (70, .55)): ao -= np.clip((flou(H, r) - H) * f, 0, .4)
        ao = np.clip(ao, .08, 1) * s.O
        cav = (flou(H, 4) - H) * M; creux = np.clip(cav * 26, 0, 1); arete = np.clip(-cav * 30, 0, 1) * np.clip(flou(M * 1., 5) * 2 - 1, 0, 1)
        # vraies matières : jamais une couleur unie. Taches, veines, crasse dans les creux, usure sur les arêtes
        K = s.K; g = (K * (.3, .59, .11)).sum(2, keepdims=True); K = g + (K - g) * vif; K = K * (np.clip(.30 + 1.15 * u3 + .9 * (n1 - .5) + .5 * (n2 - .5), .12, 1.6) * (.52 + .48 * liss(s.H, .1, .95)))[..., None]
        K = K * (1 + (tex(FB, s.X, s.Y, .8)[..., None] - .5) * np.array([.5, .05, -.55])); sale = np.array([.030, .022, .015]); K = K * (1 - .7 * creux[..., None]) + sale * (creux * .5)[..., None]
        K = K * (1 + arete[..., None] * (.45 + metal[..., None] * 1.1)); rou = np.clip((n1 - .56) * 5, 0, 1) * metal; K = K * (1 - .6 * rou[..., None]) + np.array([.10, .038, .012]) * .6 * rou[..., None]
        G = np.clip(s.G * (1 - .6 * creux) * (1 - .7 * rou) * (.55 + .9 * n2), 0, 1.4) / 1.4
        fl = flou(M * 1., 7) ** 2; em = s.E * (np.clip(.25 + 1.5 * (n1 * .6 + n2 * .4 - .22), .2, 1.3) * (.35 + .65 * fl))[..., None]; em[..., 1:] *= (.55 + .45 * np.clip(n1 * 1.5, 0, 1))[..., None]
        for x, y, r, c, f in s.halos: em += c * (f * np.exp(-((s.X - x) ** 2 + (s.Y - y) ** 2) / (r * r) * 5))[..., None]
        e = np.clip(em.max(2), 0, 1); img = K * (ao * (.62 + .38 * nz))[..., None]; A = M * 1.
        if s.poils:
            x, y, z, an, l, h, co = [np.concatenate([p[i] for p in s.poils]) for i in range(7)]; r = rs(5); q = np.tile(np.arange(len(x)), 3); j2 = r.rand(len(q)); x, y, z, an, l, h, co = x[q] + (r.rand(len(q)) - .5) * .05, y[q] + (r.rand(len(q)) - .5) * .05, z[q], an[q] + (r.rand(len(q)) - .5) * .5, l[q] * (.55 + .6 * j2), r.rand(len(q)), co[q]
            i = np.clip(((x - s.box[0]) * PX).astype(int), 0, s.w - 1); j = np.clip(((y - s.box[2]) * PX).astype(int), 0, s.h - 1); ok = (s.H[j, i] > -5) & (np.abs(s.H[j, i] - z) < .1); x, y, z, an, l, h, co, i, j = [q[ok] for q in (x, y, z, an, l, h, co, i, j)]
            for ex, ey, er in s.yeux: q = np.hypot(x + np.cos(an) * l * .6 - ex, y + np.sin(an) * l * .6 - ey) > er; q &= np.hypot(x - ex, y - ey) > er; x, y, z, an, l, h, co, i, j = [v[q] for v in (x, y, z, an, l, h, co, i, j)]
            cg = (co * (.3, .59, .11)).sum(1, keepdims=True); co = cg + (co - cg) * vif; tou = .5 + tex(FB2, x, y, .7) * 1.0
            o = np.argsort(z + h * .02); B = (K[j, i] * .5 + co * .5) * (ao[j, i] * tou * (.4 + 1.05 * h ** 1.5))[:, None]; im = Image.fromarray(np.uint8(np.clip(np.dstack([img, A]), 0, 1) ** (1 / 2.2) * 255), 'RGBA'); D = ImageDraw.Draw(im)
            no = Image.fromarray(np.uint8(np.clip(np.dstack([nx * .5 + .5, ny * .5 + .5, G]), 0, 1) * 255), 'RGB'); D2 = ImageDraw.Draw(no); co2 = (h - .5) * 1.1; px, py = nx[j, i] * .8 - np.sin(an) * co2 + np.cos(an) * .22, ny[j, i] * .8 + np.cos(an) * co2 + np.sin(an) * .22; Nc = np.uint8(np.clip(np.stack([px * .5 + .5, py * .5 + .5, .18 + .25 * h], 1), 0, 1) * 255)
            X, Y = (x - s.box[0]) * PX, (y - s.box[2]) * PX; U, V = X + np.cos(an) * l * PX, Y + np.sin(an) * l * PX; Bc = np.uint8(np.clip(B, 0, 1) ** (1 / 2.2) * 255); cr = (h - .5) * .6; mx, my = (X + U) / 2 - (V - Y) * cr, (Y + V) / 2 + (U - X) * cr
            for q in o: P = [(X[q], Y[q]), (mx[q], my[q]), (U[q], V[q])]; w = 2 if h[q] > .9 else 1; D.line(P, fill=(int(Bc[q, 0]), int(Bc[q, 1]), int(Bc[q, 2]), 255), width=w); D2.line(P, fill=tuple(int(v) for v in Nc[q]), width=w)
            Z = np.asarray(im) / 255.; img, A = Z[..., :3] ** 2.2, Z[..., 3]; Z = np.asarray(no) / 255.; nx, ny, G = Z[..., 0] * 2 - 1, Z[..., 1] * 2 - 1, Z[..., 2]
        img = img * (1 - e[..., None]) + np.clip(em / np.maximum(em.max(2, keepdims=True), 1e-4), 0, 1) * e[..., None]
        h2, w2 = s.h // 4 * 4, s.w // 4 * 4; red = lambda P: (P[:h2, :w2][::2, ::2] + P[:h2, :w2][1::2, ::2] + P[:h2, :w2][::2, 1::2] + P[:h2, :w2][1::2, 1::2]) / 4
        a = red(A); c = red(np.clip(img * 1.35, 0, 1) * A[..., None]) / np.maximum(a, 1e-4)[..., None]
        # la couleur déborde un peu sous le vide, pour des bords propres
        flc = np.dstack([flou(c[..., i] * (a > .5), 3) for i in range(3)]) / np.maximum(flou((a > .5) * 1., 3), 1e-3)[..., None]; c = np.where(a[..., None] > .5, c, np.clip(flc, 0, 1))
        return dict(c=np.dstack([np.clip(c, 0, 1) ** (1 / 2.2), a]), nx=red(nx) * .5 + .5, ny=red(ny) * .5 + .5, h=np.clip(red(np.where(M, s.H, 0)) / 1.8, 0, 1), e=red(e), g=red(G), I=s.I[:h2, :w2][::4, ::4], pr=s.pr, box=s.box)
def flot(A, B):
    """où va chaque point de la pose A dans la pose B : chaque morceau du corps connaît sa place dans les deux"""
    I = A['I']; h, w = I.shape; X, Y = np.meshgrid(A['box'][0] + (np.arange(w) * 4 + 2) / PX, A['box'][2] + (np.arange(h) * 4 + 2) / PX); D = np.zeros((h, w, 2)); ok = I >= 0; pa, pb = A['pr'], B['pr']
    if len(pa) != len(pb): print('morceaux differents', len(pa), len(pb)); return D
    for i in np.unique(I[ok]):
        m = I == i; x, y = X[m], Y[m]; a, b = pa[i], pb[i]
        if a[0] == 'c':
            _, ax, ay, bx, by, ra, rb = a; _, cx, cy, dx, dy, rc, rd = b; L = np.hypot(bx - ax, by - ay); M = np.hypot(dx - cx, dy - cy)
            if L < .03 or M < .03: nx, ny = x + (cx + dx - ax - bx) / 2, y + (cy + dy - ay - by) / 2
            else:
                u, v = (bx - ax) / L, (by - ay) / L; e, f = (dx - cx) / M, (dy - cy) / M; t = (x - ax) * u + (y - ay) * v; q = (y - ay) * u - (x - ax) * v; q = q * (rc + rd) / (ra + rb); t = np.where(t < 0, t, np.where(t > L, t - L + M, t * M / L)); nx, ny = cx + e * t - f * q, cy + f * t + e * q
        elif a[0] == 'e': c, d = np.cos(a[3]), np.sin(a[3]); u, v = ((x - a[1]) * c + (y - a[2]) * d) * b[4] / a[4], (-(x - a[1]) * d + (y - a[2]) * c) * b[5] / a[5]; c, d = np.cos(b[3]), np.sin(b[3]); nx, ny = b[1] + u * c - v * d, b[2] + u * d + v * c
        else: Q = np.c_[a[1], np.ones(len(a[1]))]; T = np.linalg.lstsq(Q, b[1], rcond=None)[0]; Z = np.c_[x, y, np.ones(len(x))] @ T; nx, ny = Z[:, 0], Z[:, 1]
        D[m] = np.c_[nx - x, ny - y]
    # autour du corps, le mouvement se prolonge en douceur
    P = ok * 1.; F = D * P[..., None]
    for r in (1, 2, 4, 8, 16, 32, 64): q = flou(P, r); V = np.dstack([flou(F[..., i], r) for i in (0, 1)]) / np.maximum(q, 1e-6)[..., None]; n = (P < .5) & (q > .02); F[n] = V[n]; P[n] = 1
    return np.dstack([flou(F[..., i], 1) for i in (0, 1)])
def flou(A, r):
    for ax in (0, 1):
        n = A.shape[ax]; c = np.cumsum(np.insert(A, 0, 0, axis=ax), axis=ax); i = np.arange(n); a, b = np.clip(i - r, 0, n), np.clip(i + r + 1, 0, n); w = 2 * r + 1; A = (np.take(c, b, ax) - np.take(c, a, ax)) / w
    return A
def decal(A, dx, dy):
    B = np.zeros_like(A); h, w = A.shape
    if abs(dx) >= w or abs(dy) >= h: return B
    B[max(0, -dy):h - max(0, dy), max(0, -dx):w - max(0, dx)] = A[max(0, dy):h - max(0, -dy), max(0, dx):w - max(0, -dx)]; return B
