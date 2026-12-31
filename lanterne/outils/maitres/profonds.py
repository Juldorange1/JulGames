"""Cinq maîtres qu'on ne rencontre que dans les profondeurs du mode Infini. Mêmes règles que modeles.py."""
from modeles import *
import modeles as _m
def plume(s, x, y, z, an, l, w, mat, k=0.):
    """une plume : feuille allongée et sa tige"""
    c, d = cos(an), sin(an); K = lambda t, q: (x + c * t * l - d * q * w, y + d * t * l + c * q * w)
    s.plan([K(0, .25), K(.3, .5), K(.75, .5), K(1, .05), K(.8, -.45), K(.3, -.5), K(0, -.25)], z, mat, .03, .035, k, 1, None, None, an); s.cap((*K(.02, 0), z + .02), (*K(.92, 0), z + .02), .014, .004, CORNE, 0)
def lame(s, x, y, z, an, l, w, q, mat):
    """faucille : courbe du côté q"""
    c, d = cos(an), sin(an); K = lambda t, u: (x + c * t * l - d * u * w * q, y + d * t * l + c * u * w * q)
    s.plan([K(0, -.3), K(.3, .1), K(.65, .15), K(1, -.55), K(.72, .75), K(.35, .85), K(0, .4)], z, mat, .045, .07, 0, 1)

def mammouth(s, p, a, c):
    F = Mat('#1a0d07', '#5e3620', 'peau', .02, .12, 10, (1500, .17, '#80502e')); FN = Mat('#0c0605', '#36190e', 'peau', .02, .12, 10, (2100, .2, '#4a2818')); PE = Mat('#2a1a14', '#7a5646', 'peau', .02, .3, 14); GL = Mat('#2c6c98', '#d0f2ff', 'lisse', .004, 1.4, 44, lum=.22); IV = Mat('#8a7450', '#f6ecd0', 'corne', .008, .6, 24)
    g = sin(p) * .2 * (1 - a) * (1 - c)
    for x, d in ((.45, 1), (-.95, -1)):
        for q in (1, -1): u = g * q * d; s.cap((x, q * .42, .45), (x + .05 + u, q * .58, .2), .27, .23, FN); s.ell((x + .14 + u, q * .6, .08), (.22, .2, .14), PE); griffes(s, x + .2 + u, q * .6, .06, 0, 4, .17, .7, .06, CORNEN)
    s.tube([(-1.1, 0, .6), (-1.35, .05 + sin(p) * .08, .5), (-1.55, sin(p) * .16, .4)], [.1, .06, .05], FN)
    s.ell((-.5, 0, .6), (.86, .7, .55), F, 0, .1); s.ell((.1, 0, .85), (.56, .6, .46), F, 0, .1, dens=1.3)
    for x, y, h, r in ((-.95, .1, .3, .1), (-.72, -.22, .42, .12), (-.5, .16, .5, .14), (-.2, -.2, .55, .15), (-.12, .28, .42, .12), (.12, 0, .5, .14), (-.62, .42, .28, .09), (-.35, -.46, .3, .1)): z = 1.0 + x * .1; s.cap((x, y, z), (x - h * .75, y * 1.7, z + h), r, .01, GL, .01); s.cap((x + .05, y * 1.2, z), (x - h * .3, y * 1.3 + .1, z + h * .6), r * .6, .01, GL, .01)
    b = -a * .16 + c * .2; hx = .8 + b
    for q in (1, -1): s.ell((hx - .22, q * .5, .86), (.3, .2, .09), FN, q * (-.5 + sin(p * 2) * .08), .02)
    s.ell((hx, 0, .85), (.46, .42, .42), F, 0, .08, dens=1.4); s.ell((hx - .06, 0, 1.12), (.3, .3, .26), FN, 0, .08, dens=1.8)
    t = sin(p) * .12 * (1 - a); e = a * -.3 + c * .42; s.tube([(hx + .3, 0, .95), (hx + .62, 0, .84), (hx + .92 + e * .5, t * .7, .66), (hx + 1.14 + e, t * 1.5, .6), (hx + 1.26 + e, t * 2.3 + .06, .66)], [.24, .19, .145, .1, .065], PE, .04, 7)
    for i in range(9): x = hx + .4 + i * .075; s.cap((x, -.14 + i * .008, .98 - i * .04), (x, .14 - i * .008, .98 - i * .04), .017, .017, PE, .01)
    for q in (1, -1):
        s.tube([(hx + .3, q * .24, .72), (hx + .66, q * .54, .6), (hx + 1.12, q * .68, .62), (hx + 1.52, q * .5, .78), (hx + 1.68, q * .16, .96)], [.125, .125, .1, .066, .012], IV, .02, 8); s.cap((hx + .3, q * .24, .72), (hx + .42, q * .34, .68), .15, .14, FN, .03); s.oeil(hx + .22, q * .3, 1.1, .045, '#8fe6ff', .9 + a)
    s.lueur(-.3, 0, .8, '#7fd8ff', .16 + a * .25)

def mante(s, p, a, c):
    V = Mat('#12280a', '#74b83a', 'peau', .01, .7, 26); VC = Mat('#2a4a14', '#b8dc6a', 'peau', .01, .7, 26); EL = Mat('#1a3a12', '#8ccc4e', 'corne', .012, .8, 30); AI = Mat('#0c1a10', '#2e5030', 'lisse', .006, 1., 30); LM = Mat('#4a5a34', '#eaf6c0', 'metal', .006, 1.3, 36)
    for i, (x, kx, ky, fx, fy) in enumerate(((.2, .5, .85, .72, 1.42), (-.1, -.45, .9, -.85, 1.5))):
        for q in (1, -1): w = sin(p + i * 2.4 + (q > 0) * np.pi) * .16; l = max(0, cos(p + i * 2.4 + (q > 0) * np.pi)) * .1; k = (kx + w * .6, q * ky, .75 + l); f = (fx + w, q * fy, .04 + l); s.cap((x, q * .14, .5), k, .065, .05, V, .02); s.cap(k, f, .045, .014, VC, .01); s.ell(k, (.06, .06, .06), VC, k=.01); s.cap(f, (f[0] + .14, f[1] + q * .05, .03), .02, .005, AI, 0)
    w = sin(p) * .05
    for i in range(7): u = i / 6; s.ell((-.35 - u * 1.35, w * u * 2, .5 - u * .1), (.3, .34 * (1 - (u - .25) ** 2 * .9), .3 - u * .08), VC if i % 2 else V, 0, .02)
    for q in (1, -1): s.cap((-1.75, w * 2 + q * .08, .38), (-2.0, w * 2 + q * .2, .4), .035, .006, AI, .01)
    o = .04 + a * .32 + c * .2
    for q in (1, -1):
        s.plan([(-.1, q * .03), (-.5, q * (.34 + o)), (-1.15, q * (.42 + o * 1.7)), (-1.75, q * (.2 + o * 2)), (-1.5, q * (.02 + o)), (-.7, q * .0)], .74, AI, .03, .03, 0, 1); s.plan([(-.02, q * .02), (-.35, q * (.3 + o * .6)), (-.95, q * (.36 + o * 1.1)), (-1.5, q * (.14 + o * 1.2)), (-1.2, q * (.0 + o * .5)), (-.5, q * .0)], .82, EL, .05, .05, 0, 1)
        for i in range(4): s.cap((-.12, q * .05, .9), (-.6 - i * .2, q * (.3 - i * .06 + o * (.6 + i * .15)), .9), .016, .005, VC, 0)
    b = -a * .1 + c * .14; s.cap((-.1, 0, .7), (.95 + b, 0, .86), .24, .15, V, .03)
    for i in range(5): x = .05 + i * .19; s.cap((x + b, -.14, .93), (x + .03 + b, .14, .93), .03, .03, VC, .02)
    for q in (1, -1):
        sh = (.74 + b, q * .14, .8); el = (1.06 + b - a * .3 + c * .12, q * (.72 + a * .14 - c * .1), .95); ha = (1.62 + b - a * .8 + c * .4, q * (.62 + a * .42 - c * .2), .95)
        s.cap(sh, el, .11, .1, V, .02); s.cap(el, ha, .15, .08, VC, .02)
        for i in range(5): u = .15 + i * .17; X, Y = lerp(el[0], ha[0], u), lerp(el[1], ha[1], u); s.cap((X, Y - q * .08, .98), (X + .02, Y - q * .2, 1.0), .028, .004, CORNEN, 0)
        an = -q * (.75 + c * .55 - a * 1.15); lame(s, ha[0], ha[1], 1.04, an, 1.0, .24, q, LM); s.ell((ha[0], ha[1], .98), (.1, .1, .1), V, k=0)
    hx = 1.16 + b; s.plan([(hx + .34, 0), (hx + .1, .2), (hx - .1, .3), (hx - .14, 0), (hx - .1, -.3), (hx + .1, -.2)], .98, V, .07, .1, 0, 1); s.ell((hx, 0, 1.0), (.17, .15, .14), VC, k=.04)
    for q in (1, -1): s.ell((hx + .01, q * .25, 1.04), (.13, .1, .13), Mat('#3a0a10', '#d8344a', 'lisse', 0, 1.6, 50, lum=.25), q * .3, 0); s.oeil(hx + .06, q * .25, 1.13, .035, '#ff5a6a', .7 + a); s.tube([(hx + .12, q * .06, 1.08), (hx + .5, q * (.22 + w), 1.15), (hx + .85, q * (.46 + w * 2), 1.12)], [.022, .015, .004], AI, 0, 6); s.cap((hx + .28, q * .04, .98), (hx + .42, q * (.02 + a * .06), .92), .04, .006, CORNEN, .01)

def tortue(s, p, a, c):
    RO = Mat('#15100e', '#5c4a40', 'pierre', .03, .2, 12); RC = Mat('#241a16', '#7c6252', 'pierre', .03, .25, 12); LA = Mat('#a82408', '#ffb43c', 'lisse', .01, 0, 10, lum=.85); PE = Mat('#1c1410', '#6a4c38', 'ecaille', .026, .4, 16, ech=.1); GR = Mat('#3a0e06', '#a8401c', 'ecaille', .02, .4, 16, ech=.08)
    g = sin(p) * .2 * (1 - a) * (1 - c); re = a * .34
    for x, d, y in ((.62, 1, .72), (-.72, -1, .7)):
        for q in (1, -1): u = g * q * d; X, Y = x + (.34 if d > 0 else -.12) + u - re * d * .4, q * (y + .34 - re * .4); s.cap((x * .8, q * .5, .3), (X, Y, .16), .26, .2, PE); s.ell((X + .08, Y, .1), (.24, .2, .14), PE); griffes(s, X + .16, Y, .08, q * .25, 4, .24, .6, .055, CORNEN)
    w = sin(p) * .1; s.tube([(-.9, 0, .3), (-1.3, w, .25), (-1.65, w * 1.8, .24)], [.2, .13, .09], PE); s.ell((-1.76, w * 2, .26), (.2, .17, .17), RO, k=.02)
    for i in range(6): b = i * TAU / 6 + .4; s.cap((-1.76 + cos(b) * .1, w * 2 + sin(b) * .1, .32), (-1.76 + cos(b) * .32, w * 2 + sin(b) * .3, .34), .06, .006, CORNEN, 0)
    hx = 1.35 - re * 1.3 + c * .34; t = sin(p) * .06; s.cap((.7, 0, .42), (hx, t, .56), .27, .2, GR, .04); s.ell((hx + .12, t, .58), (.32, .27, .24), PE, 0, .06); s.plan([(hx + .26, t - .19), (hx + .5, t - .1), (hx + .64, t), (hx + .5, t + .1), (hx + .26, t + .19)], .6, CORNEN, .07, .12, .02, 1)
    for q in (1, -1): s.cap((hx + .0, t + q * .2, .74), (hx - .22, t + q * .36, .86), .075, .008, CORNE, .01); s.oeil(hx + .2, t + q * .18, .74, .042, '#ffa030', 1 + a); s.creuse((hx + .5, t + q * .05), (.03, .02), .04, 0, .9)
    s.ell((-.1, 0, .24), (1.14, 1.02, .28), RO, 0, .02)
    for i in range(20): b = i * TAU / 20 + .08; x, y = -.1 + cos(b) * 1.08, sin(b) * .96; s.cap((x, y, .38), (x + cos(b) * .17, y + sin(b) * .17, .32), .1, .05, RC, .01)
    H = lambda X, Y: .32 + .72 * np.sqrt(np.clip(1 - ((X + .1) / 1.02) ** 2 - (Y / .9) ** 2, 0, 1)); s.ell((-.1, 0, .32), (1.02, .9, .72), LA, k=0); s.pr.append(('e', -.1, 0, 0, 1.02, .9)); r = rs(3)
    def dalle(x, y, R, n, d, m):
        P = [(x + cos(d + i * TAU / n) * R * (.92 + r.rand() * .12), y + sin(d + i * TAU / n) * R * (.92 + r.rand() * .12)) for i in range(n)]; s.plan(P, lambda X, Y: H(X, Y) + .05, m, .07, .06); z = float(H(np.array([[x]]), np.array([[y]]))[0, 0])
        for k in range(2): s.cap((x + k * .03, y, z + .08), (x * 1.12 - .02 - k * .05, y * 1.12 + k * .02, z + .28 - k * .04), R * (.42 - k * .12), .015, RC if k else RO, .02)
    dalle(-.1, 0, .315, 6, 0, RC)
    for i in range(6): b = i * TAU / 6 + TAU / 12; dalle(-.1 + cos(b) * .56, sin(b) * .5, .305, 6, 0, RO if i % 2 else RC)
    for i in range(11): b = i * TAU / 11; dalle(-.1 + cos(b) * .87, sin(b) * .77, .235, 5, b, RC if i % 2 else RO)
    s.lueur(-.1, 0, 1.3, '#ff6a18', .22 + a * .5 + c * .2)

def roc(s, p, a, c):
    B = Mat('#0c1830', '#3f66a8', 'tissu', .012, .4, 18); BC = Mat('#1c3258', '#7ea6dc', 'tissu', .012, .4, 18); BL = Mat('#5a7090', '#eaf4ff', 'tissu', .012, .4, 18); CO = Mat('#101c34', '#4a70b0', 'peau', .02, .3, 14, (1500, .1, '#8ab0e8')); TE = Mat('#7a8aa0', '#ffffff', 'peau', .016, .3, 14, (1800, .1, '#ffffff')); BE = Mat('#8a4a08', '#ffc84a', 'corne', .008, .9, 28)
    f = sin(p) * .13 - a * .3 + c * .12; k = 1 + f * .5; r = .1 + a * .35 - c * .25
    for i in range(7): b = np.pi + (i - 3) * .17; plume(s, -.5, sin(b) * .1, .4 + (3 - abs(i - 3)) * .02, b, 1.18 - abs(i - 3) * .07, .23, BC if i % 2 else B)
    for q in (1, -1):
        A = lambda an: q * an; ep = (.16, q * .3); co = (.42 - r * .3, q * .95 * k); ma = (.3 - r * .8, q * 1.42 * k)
        for i in range(8): u = i / 7; x, y = lerp(ma[0], co[0], u * .5), lerp(ma[1], co[1], u * .5); an = A(1.25 + u * 1.35 + r * .5); plume(s, x, y, .52 + i * .008, an, (1.02 - u * .16) * (.8 + .2 * k), .23, B if i % 2 else Mat('#0a1428', '#2c4c86', 'tissu', .012, .4, 18))
        for i in range(7): u = i / 6; x, y = lerp(co[0], ep[0] - .1, u), lerp(co[1], ep[1], u); plume(s, x, y, .58 + i * .008, A(2.62 + u * .3), .86 - u * .1, .25, BC if i % 2 else B)
        for i in range(11): u = i / 10; x, y = (lerp(ma[0], co[0], u * 2), lerp(ma[1], co[1], u * 2)) if u < .5 else (lerp(co[0], ep[0], u * 2 - 1), lerp(co[1], ep[1], u * 2 - 1)); plume(s, x + .02, y, .7 + (i % 2) * .012, A(1.9 + u * 1.0), .46, .19, BL if i % 2 else BC)
        s.tube([(*ep, .74), (*co, .82), (*ma, .74)], [.17, .12, .06], CO, .03, 8)
        for i in range(3): plume(s, ma[0], ma[1], .78, A(.5 + i * .35), .34, .12, BL)
        s.cap((-.35, q * .18, .35), (-.42 + c * .3, q * .42, .2), .1, .06, BE, .02); griffes(s, -.36 + c * .3, q * .43, .16, 0, 3, .26, .5, .05, CORNEN)
    s.ell((-.18, 0, .62), (.62, .36, .38), CO, 0, .06); s.ell((.32, 0, .72), (.36, .32, .34), CO, 0, .06, dens=1.3)
    hx = .86 - a * .16 + c * .24; s.cap((.4, 0, .82), (hx, 0, .95), .24, .2, TE, .04); s.ell((hx + .04, 0, .96), (.27, .22, .24), TE, 0, .05, dens=1.4)
    for i in range(5): plume(s, hx - .08, (i - 2) * .06, 1.12 + (2 - abs(i - 2)) * .02, np.pi + (i - 2) * -.24, .46 - abs(i - 2) * .06, .12, BC if i % 2 else BL)
    s.plan([(hx + .2, -.13), (hx + .42, -.1), (hx + .66, 0), (hx + .42, .1), (hx + .2, .13)], .96, BE, .07, .12, .02, 1); s.cap((hx + .5, 0, 1.02), (hx + .72, 0, .86), .055, .008, CORNEN, .02)
    for q in (1, -1): s.cap((hx - .02, q * .15, 1.12), (hx + .24, q * .13, 1.1), .045, .02, B, .01); s.oeil(hx + .13, q * .17, 1.06, .042, '#ffe25a', .9 + a); s.creuse((hx + .3, q * .05), (.03, .015), .03, 0, .9)
    s.lueur(0, 0, 1.0, '#7ab8ff', a * .3)

def gorgone(s, p, a, c):
    E = Mat('#0c241c', '#3f9a70', 'ecaille', .028, .6, 20, ech=.1); EV = Mat('#2a3c18', '#a8b860', 'ecaille', .02, .5, 18, ech=.09); PE = Mat('#24402e', '#7cb890', 'peau', .012, .4, 18); SE = Mat('#10301c', '#5cc05a', 'ecaille', .016, .8, 24, ech=.045); BR = Mat('#3a2408', '#c89a40', 'metal', .01, 1.2, 28)
    P = []; R = []
    for i in range(15): u = i / 14; w = sin(p - u * 7) * .4 * u ** .7; P.append((-.1 - u * 2.05 + .25 * u * u, w + .12 * sin(u * 6), .5 - u * .3)); R.append(lerp(.36, .03, u ** 1.15))
    s.tube(P, R, E, .04, 6)
    for i in range(1, 12): x, y, z = P[i]; r = R[i]; s.cap((x, y - r * .3, z + r * .92), (x, y + r * .3, z + r * .92), r * .16, r * .16, EV, .02)
    x, y, z = P[-1]
    for i in range(4): s.ell((x - .02 - i * .075, y, z), (.055, .055 - i * .007, .05), BR, k=0)
    s.ell((-.02, 0, .66), (.36, .4, .36), PE, 0, .06); s.ell((.04, 0, .86), (.3, .5, .26), BR, 0, .02); s.ell((.02, 0, .98), (.18, .22, .16), BR, k=.01)
    for q in (1, -1):
        for i in range(3): s.ell((.02 - i * .05, q * (.5 + i * .06), .96 - i * .06), (.24 - i * .03, .17, .15), BR, q * .2, 0)
        el = (.42 - a * .5 + c * .1, q * (.92 + a * .1), .76); ha = (.98 - a * .7 + c * .45, q * (.74 + a * .32 - c * .22), .76); s.cap((.04, q * .5, .86), el, .14, .11, PE, .02); s.cap(el, ha, .11, .08, PE, .02); s.cap((lerp(el[0], ha[0], .35), lerp(el[1], ha[1], .35), .78), (lerp(el[0], ha[0], .8), lerp(el[1], ha[1], .8), .78), .125, .1, BR, 0); s.ell(ha, (.11, .1, .09), PE); griffes(s, ha[0] + .04, ha[1], .76, -q * .15, 4, .27, .55, .035, CORNEN)
    hx = .3 - a * .08 + c * .16; s.ell((hx, 0, 1.0), (.27, .25, .26), PE, 0, .03); s.plan([(hx + .06, -.2), (hx + .24, -.13), (hx + .33, 0), (hx + .24, .13), (hx + .06, .2), (hx, 0)], 1.16, BR, .04, .05, .01, 1)
    for q in (1, -1): s.oeil(hx + .2, q * .09, 1.19, .045, '#b8ff5a', 1.2 + a * 1.4, 1, 4)
    for i in range(15):
        b = (.55 + i / 14 * (TAU - 1.1)); w = sin(p * 2 + i * 1.9) * .2; L = (.62 + (i % 3) * .1) * (1 + a * .25 - c * .05); av = 1 if abs(b - np.pi) > 1.2 else .7; q1 = (hx - .02 + cos(b) * .2, sin(b) * .2, 1.14); q2 = (hx - .02 + cos(b + w * .4) * L * .55, sin(b + w * .4) * L * .55, 1.24 + (i % 2) * .08); q3 = (hx - .02 + cos(b - w * .5) * L * .85, sin(b - w * .5) * L * .85, 1.18 + (i % 2) * .08); an = b + w * .5 + (.5 if sin(b) < 0 else -.5) * av; q4 = (q3[0] + cos(an) * L * .3, q3[1] + sin(an) * L * .3, 1.2 + (i % 2) * .08)
        s.tube([q1, q2, q3, q4], [.075, .066, .055, .045], SE if i % 3 else EV, .015, 6); s.ell((q4[0] + cos(an) * .05, q4[1] + sin(an) * .05, q4[2] + .01), (.095, .064, .055), SE if i % 3 else EV, an, .01)
        for q in (1, -1): s.ell((q4[0] + cos(an) * .07 - sin(an) * .035 * q, q4[1] + sin(an) * .07 + cos(an) * .035 * q, q4[2] + .055), (.016, .016, .014), Mat('#ffe040', '#fff080', 'lisse', 0, 1, 40, lum=.6), 0, 0)
    s.lueur(hx + .35, 0, .5, '#b8ff5a', .12 + a * .55)

MOD.update(mammouth=mammouth, mante=mante, tortue=tortue, roc=roc, gorgone=gorgone)
BOX.update(mammouth=(-2.15, 3.35, -1.6, 1.6), mante=(-2.15, 3.0, -1.75, 1.75), tortue=(-2.2, 2.45, -1.5, 1.5), roc=(-2.05, 2.15, -2.85, 2.85), gorgone=(-2.35, 2.1, -1.55, 1.55))
_mv = _m._mv
MOUV.update(mammouth=_mv(.05, .03, -.12, .18, z0=.25, z1=.7), mante=_mv(.05, .02, -.08, .12, z0=.5, z1=.85), tortue=_mv(.03, .02, -.02, .06, z0=.2, z1=.5), roc=_mv(.04, .03, -.1, .16, z0=.2, z1=.5), gorgone=_mv(.08, .02, -.08, .14, z0=.55, z1=.8))
