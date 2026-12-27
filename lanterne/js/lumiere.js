/* Éclairage par la carte graphique : le monde est dessiné en plein jour, puis cette page le plonge dans le noir et l'éclaire.
   Une petite carte de lumière en couleurs (lanternes, bougies, tirs, explosions) sert à la fois d'ombre, de relief, de reflets,
   de halo et de brume lumineuse. Sans carte graphique, rendu.js garde son ancien dessin. */
'use strict';
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS_VIF = `precision mediump float;varying vec2 v;uniform sampler2D W,L,G;uniform vec2 px;
void main(){vec3 a=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*px;vec3 l=texture2D(L,v+o).rgb*5.2;a+=texture2D(W,v+o).rgb*l/(1.+.62*max(l.r,max(l.g,l.b)));}a*=.25;
float m=max(a.r,max(a.g,a.b));a*=smoothstep(.55,1.,m);vec4 g=texture2D(G,v);float n=max(g.r,max(g.g,g.b));gl_FragColor=vec4(a+g.rgb*smoothstep(.25,.8,n)*.95,1.);}`;
const FS_FLOU = `precision mediump float;varying vec2 v;uniform sampler2D T;uniform vec2 d;
void main(){vec3 c=texture2D(T,v).rgb*.2;c+=(texture2D(T,v+d*1.4).rgb+texture2D(T,v-d*1.4).rgb)*.18;c+=(texture2D(T,v+d*3.3).rgb+texture2D(T,v-d*3.3).rgb)*.12;c+=(texture2D(T,v+d*5.6).rgb+texture2D(T,v-d*5.6).rgb)*.07;c+=(texture2D(T,v+d*8.5).rgb+texture2D(T,v-d*8.5).rgb)*.03;gl_FragColor=vec4(c,1.);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D W,L,B;uniform vec2 px,lp;uniform vec3 froid,chaud;uniform float t,poli,peur;
float H(vec2 q){return dot(texture2D(W,q).rgb,vec3(.34,.45,.21));}
vec3 S(vec2 q){return texture2D(L,q).rgb;}
float al(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec3 w=texture2D(W,v).rgb;vec3 fl=(texture2D(W,v+vec2(px.x*1.3,0.)).rgb+texture2D(W,v-vec2(px.x*1.3,0.)).rgb+texture2D(W,v+vec2(0.,px.y*1.3)).rgb+texture2D(W,v-vec2(0.,px.y*1.3)).rgb)*.25;w=clamp(w+(w-fl)*.85,0.,1.);
 vec3 l=S(v)*.28;for(int i=0;i<6;i++){float a=float(i)*1.0472;l+=S(v+vec2(cos(a),sin(a))*lp*1.7)*.12;}l*=5.2;l/=1.+1.02*max(l.r,max(l.g,l.b));l*=1.14;
 float e=dot(l,vec3(.333));
 vec2 q=lp*5.;vec2 g=vec2(dot(S(v+vec2(q.x,0.))-S(v-vec2(q.x,0.)),vec3(.333)),dot(S(v+vec2(0.,q.y))-S(v-vec2(0.,q.y)),vec3(.333)));
 float gl=length(g);vec2 dir=gl>.0008?g/gl*smoothstep(0.,.055,gl):vec2(0.);
 vec2 o=px*1.25;vec2 n=vec2(H(v-vec2(o.x,0.))-H(v+vec2(o.x,0.)),H(v-vec2(0.,o.y))-H(v+vec2(0.,o.y)));
 vec2 o2=px*3.;n+=vec2(H(v-vec2(o2.x,0.))-H(v+vec2(o2.x,0.)),H(v-vec2(0.,o2.y))-H(v+vec2(0.,o2.y)))*.6;
 float r=dot(n,dir);
 float dif=clamp(1.+r*2.3,.5,1.55);
 float sp=pow(clamp(r*2.4+.12,0.,1.),2.2)*poli*smoothstep(.12,.6,e);
 float m=max(w.r,max(w.g,w.b));
 vec3 c=w*l*dif+l*sp*.55+w*w*smoothstep(.72,1.,m)*min(e,1.)*.35;
 c+=l*l*.022+froid*.007;
 c+=texture2D(B,v).rgb*.36;
 float s=dot(c,vec3(.3,.59,.11));
 c=mix(c*mix(vec3(1.),froid*1.3+.4,.3),c,smoothstep(.0,.32,s));
 c=mix(c,c*chaud,smoothstep(.25,.9,s)*.3);
 c=mix(vec3(s),c,mix(.72,1.26,smoothstep(0.,.22,s)));
 c=(c*(2.35*c+.05))/(c*(2.2*c+.52)+.13);
 vec2 u=v-.5;float vg=1.-dot(u,u)*(.62+peur*.8);c*=mix(1.,vg,.8);c.r+=peur*dot(u,u)*.10;
 c+=(al(v*917.+fract(t))-.5)*.009;
 gl_FragColor=vec4(c,1.);}`;
const Lumiere = {
  ok: false,
  init(cv) {
    try {
      const gl = this.gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: true }); if (!gl) return; const deja = this.cv; this.cv = cv;
      const pr = f => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('programme ' + gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
      this.P = { vif: pr(FS_VIF), flou: pr(FS_FLOU), fin: pr(FS) }; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const tx = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
      this.T = { W: tx(), L: tx(), G: tx(), A: tx(), B: tx() }; this.fA = gl.createFramebuffer(); this.fB = gl.createFramebuffer(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); this.g = toileVide(4, 4); this.gc = this.g.getContext('2d'); this.ok = true;
      if (!deja) { cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; Jeu.R.taille(); }); cv.addEventListener('webglcontextrestored', () => { this.init(cv); Jeu.R.taille(); }); }
    } catch (e) { this.ok = false; console.warn('Éclairage simple :', e.message); }
  },
  /* la plus forte lumière d'un petit carré de l'image qu'on vient de dessiner : 0 = la carte graphique n'affiche rien */
  relire(x, y, r) { const gl = this.gl, n = r * 2, d = this.px = this.px && this.px.length === n * n * 4 ? this.px : new Uint8Array(n * n * 4); d.fill(0); gl.readPixels(Math.round(borne(x - r, 0, this.cv.width - n)), Math.round(borne(this.cv.height - y - r, 0, this.cv.height - n)), n, n, gl.RGBA, gl.UNSIGNED_BYTE, d); let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i], d[i + 1], d[i + 2]); return m; },
  taille(w, h) {
    if (!this.ok) return; const gl = this.gl; this.cv.width = w; this.cv.height = h; const a = this.bw = Math.max(4, Math.ceil(w / 5)), b = this.bh = Math.max(4, Math.ceil(h / 5)); this.g.width = a; this.g.height = b;
    for (const [t, f] of [[this.T.A, this.fA], [this.T.B, this.fB]]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, a, b, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); }
  },
  /* monde, lumière, et tout ce qui brille par-dessus (dessiné sur la toile du haut) */
  rendre(monde, carte, haut, o) {
    const gl = this.gl, { W, L, G, A, B } = this.T, P = this.P, env = (i, t, s) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (s) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); };
    const g = this.gc; g.globalCompositeOperation = 'copy'; g.drawImage(haut, 0, 0, this.bw, this.bh); env(0, W, monde); env(1, L, carte); env(2, G, this.g);
    const passe = (p, f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.useProgram(p.p); return p.u; }, tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
    let u = passe(P.vif, this.fA, this.bw, this.bh); gl.uniform1i(u.W, 0); gl.uniform1i(u.L, 1); gl.uniform1i(u.G, 2); gl.uniform2f(u.px, 1.2 / monde.width, 1.2 / monde.height); tri();
    for (const k of [1, 2.1]) { env(3, A); u = passe(P.flou, this.fB, this.bw, this.bh); gl.uniform1i(u.T, 3); gl.uniform2f(u.d, k / this.bw, 0); tri(); env(3, B); u = passe(P.flou, this.fA, this.bw, this.bh); gl.uniform1i(u.T, 3); gl.uniform2f(u.d, 0, k / this.bh); tri(); }
    env(3, A); u = passe(P.fin, null, this.cv.width, this.cv.height); gl.uniform1i(u.W, 0); gl.uniform1i(u.L, 1); gl.uniform1i(u.B, 3); gl.uniform2f(u.px, 1 / monde.width, 1 / monde.height); gl.uniform2f(u.lp, 1 / carte.width, 1 / carte.height); gl.uniform1f(u.t, o.t % 10); gl.uniform1f(u.poli, o.poli); gl.uniform1f(u.peur, o.peur); gl.uniform3fv(u.froid, o.froid); gl.uniform3fv(u.chaud, o.chaud); tri();
  },
};
