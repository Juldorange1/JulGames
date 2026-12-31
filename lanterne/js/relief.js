/* Relief des monstres et des personnages. Chaque image, leurs dessins animés sont réunis sur une planche ; la carte graphique en tire
   un volume (chaque partie entourée de sombre se bombe), l'éclaire depuis la lanterne la plus proche, avec reflets, ombres propres et
   liseré froid du côté de la nuit, puis fabrique leur ombre portée, à leur vraie forme. Sans carte graphique : le dessin simple. */
'use strict';
const Relief = {
  W: 2048, H: 1024, C: 170, n: 0,
  VS: 'attribute vec2 p;attribute vec4 l;attribute vec2 o;varying vec2 v;varying vec4 q;varying vec2 k;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5)*vec2(1.,1.);q=l;k=o;gl_Position=vec4(p,0.,1.);}',
  F1: 'precision mediump float;varying vec2 v;uniform sampler2D T;void main(){vec4 c=texture2D(T,v);float a=smoothstep(.45,.9,c.a),m=dot(c.rgb,vec3(.34,.45,.21));gl_FragColor=vec4(a,a*smoothstep(.03,.24,m),c.a,1.);}',
  F2: 'precision mediump float;varying vec2 v;uniform sampler2D T;uniform vec2 d;void main(){vec2 w=vec2(v.x,1.-v.y);vec3 c=texture2D(T,w).rgb*.2;c+=(texture2D(T,w+d).rgb+texture2D(T,w-d).rgb)*.17;c+=(texture2D(T,w+d*2.1).rgb+texture2D(T,w-d*2.1).rgb)*.12;c+=(texture2D(T,w+d*3.3).rgb+texture2D(T,w-d*3.3).rgb)*.075;c+=(texture2D(T,w+d*4.6).rgb+texture2D(T,w-d*4.6).rgb)*.035;gl_FragColor=vec4(c,1.);}',
  F3: `precision highp float;varying vec2 v;varying vec4 q;varying vec2 k;uniform sampler2D T,S,G;uniform vec2 px;
float h(vec2 u){u.y=1.-u.y;vec3 s=texture2D(S,u).rgb,g=texture2D(G,u).rgb;return g.r*g.r*1.15+s.g*.55+g.g*.5;}
float m(vec2 u){return dot(texture2D(T,u).rgb,vec3(.34,.45,.21));}
void main(){
 if(k.y>.5){vec2 w=vec2(v.x,1.-v.y);float a=texture2D(G,w).b*.55+texture2D(S,w).b*.45;gl_FragColor=vec4(0.,0.,0.,a);return;}
 vec4 c=texture2D(T,v);if(c.a<.01){gl_FragColor=vec4(0.);return;}
 vec4 z=vec4(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;vec4 y=texture2D(T,v+vec2(cos(a),sin(a))*px*4.2);z+=vec4(y.rgb,y.a)*(.04+dot(y.rgb,vec3(.33)));}z/=max(z.a,.001);
 vec2 e=px*3.;float h0=h(v);vec2 g=vec2(h(v+vec2(e.x,0.))-h(v-vec2(e.x,0.)),h(v+vec2(0.,e.y))-h(v-vec2(0.,e.y)))*3.1*k.x;
 vec2 f=px*1.2;g+=vec2(m(v+vec2(f.x,0.))-m(v-vec2(f.x,0.)),m(v+vec2(0.,f.y))-m(v-vec2(0.,f.y)))*.42;
 vec3 n=normalize(vec3(-g,1.)),L=normalize(q.xyz);float o=0.;for(int i=1;i<6;i++){float t=float(i)*5.;o=max(o,h(v+normalize(L.xy+1e-4)*t*px)-h0-t*.012-.12);}o=1.-clamp(o*1.5,0.,.55);
 float d=clamp(dot(n,L),0.,1.)*o,s=pow(clamp(dot(n,normalize(L+vec3(0.,0.,1.))),0.,1.),22.)*o,r=pow(1.-n.z,1.6)*clamp(-dot(n.xy,normalize(L.xy+1e-4))+.15,0.,1.);
 vec3 b=c.rgb/c.a;float no=1.-smoothstep(.05,.2,max(b.r,max(b.g,b.b)));b=mix(b,z.rgb*.42,no*.72*min(1.,k.x*1.2));vec3 w=b*b;float lu=dot(b,vec3(.3,.59,.11));
 vec3 i=w*(vec3(.19,.21,.30)+vec3(1.62,1.44,1.18)*d*1.12)+vec3(1.,.88,.68)*s*(.14+lu*.55)+vec3(.24,.36,.66)*r*(.12+lu*.6);
 i=mix(i,w,smoothstep(.86,1.,max(b.r,max(b.g,b.b)))*.55);i=mix(vec3(dot(i,vec3(.3,.59,.11))),i,1.12);
 gl_FragColor=vec4(sqrt(clamp(i,0.,1.)),1.)*c.a;}`,
  init() {
    if (this.vu) return this.gl; this.vu = 1; if (Save.d.reg.cpu) return null;
    try {
      const cv = this.cv = document.createElement('canvas'); cv.width = this.W; cv.height = this.H; const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
      const pr = f => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, this.VS], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'l'); gl.bindAttribLocation(p, 2, 'o'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (const n of ['T', 'S', 'G', 'd', 'px']) u[n] = gl.getUniformLocation(p, n); return { p, u }; };
      this.P = [pr(this.F1), pr(this.F2), pr(this.F3)]; this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); for (const [i, n, o] of [[0, 2, 0], [1, 4, 8], [2, 2, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }
      const tx = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); let f = null; if (w) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); } return { t, f }; };
      const w = this.W / 2, h = this.H / 2; this.T = tx(); this.A = tx(w, h); this.B = tx(w, h); this.G = tx(w, h); this.S = tx(w, h); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.src = toileVide(this.W, this.H); this.sc = this.src.getContext('2d'); this.out = toileVide(this.W, this.H); this.oc = this.out.getContext('2d'); this.omb = toileVide(this.W / 2, this.H / 2); this.bc = this.omb.getContext('2d');
      cv.addEventListener('webglcontextlost', () => { this.gl = null; }); return this.gl = gl;
    } catch (e) { console.warn('Sans relief :', e.message); return this.gl = null; }
  },
  /* l : cases [x, y, largeur, lumière (x, y, z), force du relief] ; h : hauteur utile de la planche */
  passe(l, h) {
    const gl = this.gl, W = this.W, H = this.H, V = [], q = (x0, y0, x1, y1, L, k, o) => { const a = x0 / W * 2 - 1, b = x1 / W * 2 - 1, c = 1 - y0 / H * 2, d = 1 - y1 / H * 2; for (const [x, y] of [[a, c], [b, c], [a, d], [a, d], [b, c], [b, d]]) V.push(x, y, L[0], L[1], L[2], 0, k, o); };
    q(0, 0, W, h, [0, 0, 1], 0, 0); for (const c of l) q(c.x, c.y, c.x + c.w, c.y + c.w, c.L, c.k, 0); for (const c of l) q(c.x, c.y, c.x + c.w, c.y + c.w, c.L, 0, 1); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STREAM_DRAW);
    const env = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }, va = (P, f, w, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, y); gl.useProgram(P.p); return P.u; }; env(0, this.T.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.src);
    /* les tampons sont rangés tête en bas : chaque lecture d'un tampon se fait donc à 1 - y */
    const [P1, P2, P3] = this.P, w = W / 2, y = H / 2; let u = va(P1, this.A.f, w, y); gl.uniform1i(u.T, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); u = va(P2, this.B.f, w, y); gl.uniform1i(u.T, 1); const flou = (de, vers, dx, dy) => { env(1, de.t); gl.bindFramebuffer(gl.FRAMEBUFFER, vers.f); gl.uniform2f(u.d, dx / w, dy / y); gl.drawArrays(gl.TRIANGLES, 0, 6); };
    flou(this.A, this.B, .8, 0); flou(this.B, this.S, 0, .8); flou(this.S, this.B, 2.3, 0); flou(this.B, this.G, 0, 2.3); u = va(P3, null, W, H); env(1, this.S.t); env(2, this.G.t); gl.uniform1i(u.T, 0); gl.uniform1i(u.S, 1); gl.uniform1i(u.G, 2); gl.uniform2f(u.px, 1 / W, 1 / H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 6 + l.length * 6, l.length * 6); this.bc.globalCompositeOperation = 'copy'; this.bc.drawImage(this.cv, 0, 0, W, H, 0, 0, W / 2, H / 2); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 6, l.length * 6); this.oc.globalCompositeOperation = 'copy'; this.oc.drawImage(this.cv, 0, 0);
  },
  /* avant chaque image : tout le monde passe sur la planche */
  prepare(R, M, dt, demo) {
    this.n++; R.rel = 0; if (R.pal > 1 || R.sansRel || Save.d.reg.cpu || !this.init() || this.gl.isContextLost()) return; const l = [], C = this.C, nx = Math.floor(this.W / C), ny = Math.floor(this.H / C), z = Math.min(2.2, R.z), X = R.cam.x, Y = R.cam.y, mx = R.cv.width / z / 2 + 130, my = R.cv.height / z / 2 + 130, vu = o => Math.abs(o.x - X) < mx && Math.abs(o.y - Y) < my, c = this.sc; let i = 0;
    const lum = (x, y, r) => { const L = M.lant ? M.lampe(x, y) : null; if (!L) return [-.6, -.6, .8]; const u = (L.ax ?? L.x) - x, v = (L.ay ?? L.y) - y, d = Math.hypot(u, v) || 1; return [u / d, v / d, borne(1.35 - d / 420, .5, 1.25)]; };
    for (const p of M.j) if (!p.tombe && vu(p) && i < 5) { if (!(dist(p.ax, p.ay, p.x, p.y) <= 260)) { p.ax = p.x; p.ay = p.y; } l.push({ p, o: p, x: i * 2 * C, y: 0, w: C * 2, e: C * 2 / 156, L: [Math.cos((p.a || 0) - 2.35), Math.sin((p.a || 0) - 2.35), .95], k: .8 }); i++; } let n = i * 2, li = 0; const suiv = () => { while (true) { if (n >= nx) { n = 0; li++; } if (li >= ny) return null; if (li === 1 && n < i * 2) { n = i * 2; if (n >= nx) continue; } return [n++ * C, li * C]; } };
    const pose = (m, mort) => { if (MONSTRES[m.k].boss || m.tr || m.k === 'mimic' && m.dort) return; const q = suiv(); if (!q) return; l.push({ m, o: m, mort, x: q[0], y: q[1], w: C, e: Math.min(z * 1.15, C / (m.r * 3.1)), L: lum(m.x, m.y, m.r), k: DOUX[m.k] ?? 1 }); };
    for (const m of M.mo) if (vu(m)) pose(m); for (const m of R.corps) if (vu(m) && m.tm < 3.5) { const k = (m.tm + dt) < .35 ? (m.tm + dt) / .35 * .55 : .55 + (m.tm + dt - .35) / 4.65 * .45; pose(m, k); } if (!l.length) return;
    const h = Math.max(...l.map(q => q.y + q.w)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, this.W, h); R.nu = 1; const ok = [];
    for (const q of l) { const o = q.o, x = o.ax ?? o.x, y = o.ay ?? o.y; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(q.x + 2, q.y + 2, q.w - 4, q.w - 4); c.clip(); c.setTransform(q.e, 0, 0, q.e, q.x + q.w / 2 - x * q.e, q.y + q.w / 2 - y * q.e); q.X = x; q.Y = y; try { if (q.p) R.joueur0(c, o, M, null, dt); else { R.monstre0(c, o, M, dt, q.mort ? .0001 : 0); this.matiere(c, o); } ok.push(q); } catch (e) { if (!this.dit) { this.dit = 1; console.warn('Relief', o.k, e); } } c.restore(); }
    R.nu = 0; try { this.passe(ok, h); } catch (e) { console.warn('Relief :', e); this.gl = null; return; } R.rel = this.n; for (const q of ok) { q.o.tuR = q; q.o.tuN = this.n; }
  },
  /* sa matière partout, pattes et cornes comprises : elle tourne avec lui */
  matiere(c, m) { const k = MATIERE_M[m.k] || PEAU_DE[m.k] || 'peau', a = DOUX[m.k] ? .25 : .62, f = Math.max(.55, m.r / 44); if (m.flash > .05) return; c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'source-atop'; c.translate(m.x, m.y); c.rotate(m.a); c.scale(f, f); const R = m.r * 1.7 / f; c.fillStyle = peau(c, k); c.fillRect(-R, -R, R * 2, R * 2); c.restore(); },
  /* la forme éclairée, posée à sa place */
  pose(c, q) { if (q.mort) return this.mort(c, q); const w = q.w / q.e, o = q.o; c.drawImage(this.out, q.x, q.y, q.w, q.w, (o.ax ?? o.x) - w / 2, (o.ay ?? o.y) - w / 2, w, w); },
  /* sa fin dépend de sa matière : la pierre et le métal éclatent, l'étoffe et la brume se défont, la chair s'affaisse */
  mort(c, q) {
    const m = q.o, w = q.w / q.e, k = Math.min(1, (m.tm || 0) / .55), f = 1 - (1 - k) ** 3, fin = borne((3.4 - (m.tm || 0)) / 1.6, 0, 1), K = MATIERE_M[m.k] || PEAU_DE[m.k] || 'peau', r = m.r; c.save(); c.translate(q.X, q.Y);
    if (K === 'pierre' || K === 'metal' || K === 'chitine') { const n = r > 30 ? 9 : 6, a0 = m.id || 1; c.globalAlpha = fin; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, b = a + TAU / n, p = (a + b) / 2, d = r * f * (.32 + .34 * ((i * 7 + a0) % 5) / 4), h = Math.sin(Math.min(1, k * 1.25) * Math.PI) * .22; c.save(); c.translate(Math.cos(p) * d, Math.sin(p) * d); c.rotate(f * (((i * 5 + a0) % 7) / 3.5 - 1) * 1.1); c.scale(1 + h, 1 + h); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * w, Math.sin(a) * w); c.lineTo(Math.cos(b) * w, Math.sin(b) * w); c.clip(); c.drawImage(this.out, q.x, q.y, q.w, q.w, -w / 2, -w / 2, w, w); c.restore(); } }
    else if (K === 'tissu' || DOUX[m.k]) { const g = borne((m.tm || 0) / 1.1, 0, 1), n = 9; for (let i = 0; i < n; i++) { const u = borne(g * 1.7 - i / n * .7, 0, 1); c.globalAlpha = 1 - u; c.drawImage(this.out, q.x, q.y + q.w * i / n, q.w, q.w / n, -w / 2 + Math.sin(i * 1.3 + g * 6) * 9 * u, -w / 2 + w * i / n - u * 20, w, w / n + .5); } }
    else { /* il bascule, rebondit un peu, puis reste au sol */ const s = 1 - .36 * f + Math.sin(Math.min(1, k * 1.5) * Math.PI * 2) * .07 * (1 - k); c.globalAlpha = fin; c.rotate(m.a); c.scale(1 + .16 * f, s); c.rotate((m.id % 2 ? 1 : -1) * .5 * f - m.a); c.drawImage(this.out, q.x, q.y, q.w, q.w, -w / 2, -w / 2, w, w); }
    c.restore();
  },
  /* ombre portée : la vraie silhouette, un peu floue, décalée à l'opposé de la lumière */
  ombre(c, q, r) { const w = q.w / q.e, L = q.L, d = Math.hypot(L[0], L[1]) || 1, a = c.globalAlpha, f = q.mort ? 1 - q.mort : 1; for (const [k, v] of [[.1, .5], [.32, .3], [.58, .2], [.88, .12]]) { c.globalAlpha = v * f; c.drawImage(this.omb, q.x / 2, q.y / 2, q.w / 2, q.w / 2, q.X - w / 2 - L[0] / d * r * k + 1, q.Y - w / 2 - L[1] / d * r * k + 2, w, w); } c.globalAlpha = a; },
  /* une image fixe (portraits du carnet) */
  toile(cv) { if (!this.init() || cv.width > this.W || cv.height > this.H) return; const w = Math.max(cv.width, cv.height), c = this.sc; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, w); c.drawImage(cv, 0, 0); this.passe([{ x: 0, y: 0, w, L: [-.55, -.65, .8], k: 1 }], w); const o = cv.getContext('2d'); o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'copy'; o.drawImage(this.out, 0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height); o.restore(); },
};
const MATIERE_M = { nuee: 'poil', gelee: 'peau', geleton: 'peau', roulard: 'metal', baril: 'poil' };
/* corps de brume : presque pas de bosses */
const DOUX = { ombre: .3, fantome: .35, veilleur: .4, meduse: .7, gelee: .6, geleton: .6, assassin: .7 };
{ const P = Rendu.prototype, im = P.image, mo = P.monstre, jo = P.joueur, om = P.ombre; P.monstre0 = mo; P.joueur0 = jo;
  P.image = function (M, moi, dt, o = {}) { if (M.L && this.fond) Relief.prepare(this, M, dt, o.demo); return im.call(this, M, moi, dt, o); };
  P.monstre = function (c, m, M, dt, mort) { if (mort && this.rel && m.tm > 3.4) return; if (!this.rel || m.tuN !== this.rel) return mo.call(this, c, m, M, dt, mort); if (!this.nu && !(mort && m.tm > .3)) Relief.ombre(c, m.tuR, m.r); Relief.pose(c, m.tuR); if (!mort && !this.nu) { this.etatM(c, m, m.r, this.t + (m.id % 97)); c.globalAlpha = 1; } };
  P.joueur = function (c, p, M, moi, dt) { if (!this.rel || p.tuN !== this.rel || p.tuR.o !== p) return jo.call(this, c, p, M, moi, dt); const an = this.anim.get(p.id) || { v: 0, d: 0 }; this.traineeJ(c, p); Relief.pose(c, p.tuR); this.suiteJ(c, p, M, Math.min(1, an.v / 160), an.d / 15); };
}
