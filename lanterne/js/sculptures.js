/* Version 21 : les maîtres sont de vraies sculptures (voir outils/maitres). Chaque planche a 16 poses, 10 pas de marche, 3 temps de préparation
   et 3 images de coup, la carte du mouvement de chaque point d'une pose à l'autre, avec ses couleurs d'un côté et son relief de l'autre. La carte graphique les éclaire en direct depuis la lanterne la plus proche :
   volumes, reflets et ombres tournent avec la lumière. Sans carte graphique, les couleurs seules suffisent. Aucun contour. */
'use strict';
const Atelier = {
  /* un petit atelier de lumière à part, qui rend une créature à la fois */
  VS: 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}',
  FS: `precision highp float;varying vec2 v;uniform sampler2D C,D,F;uniform vec2 a,b,px;uniform float f,feu,blanc,al,n,rg;uniform vec3 l,lc;
/* où va ce point entre les deux poses : les images glissent l'une vers l'autre, le corps bouge vraiment */
vec2 fl(vec2 q,float s){vec2 u=(vec2(mod(n,5.),s*4.+floor(n/5.+.01))+clamp(q,.012,.988))/vec2(10.,8.);return (vec2(texture2D(F,u).r,texture2D(F,u+vec2(.5,0.)).r)*255.-128.)/127.*rg*px;}
vec4 col(vec2 q){return texture2D(C,q);}
vec2 S(vec2 o,vec2 u){return (o+clamp(u,.003,.997))*.25;}
float R(float x,vec2 q){return texture2D(D,vec2((q.x+x)*.5,q.y*.66667)).r;}
float B(float x,vec2 q){return texture2D(D,vec2((q.x+x)*.25,.66667+q.y*.33333)).r;}
vec2 da,db;float H(vec2 u){return mix(B(0.,S(a,u-da)),B(0.,S(b,u-db)),f)*1.8;}
void main(){
 da=f*fl(v,0.);da=f*fl(v-da,0.);da=f*fl(v-da,0.);db=(1.-f)*fl(v,1.);db=(1.-f)*fl(v-db,1.);db=(1.-f)*fl(v-db,1.);vec2 A=S(a,v-da),E=S(b,v-db);vec4 k=mix(col(A),col(E),f);if(k.a<.01){gl_FragColor=vec4(0.);return;}
 vec3 K=pow(k.rgb/k.a,vec3(2.2));vec2 n=mix(vec2(R(0.,A),R(1.,A)),vec2(R(0.,E),R(1.,E)),f)*2.-1.;float nz=sqrt(max(.02,1.-dot(n,n)));
 float g=mix(B(2.,A),B(2.,E),f),e=mix(B(1.,A),B(1.,E),f);vec3 L=normalize(l);float hy=max(.001,length(L.xy)),h0=H(v),o=0.;
 for(int i=1;i<13;i++){float t=float(i)*.062;vec2 u=v+L.xy/hy*t*px;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;o=max(o,clamp((H(u)-h0-t*L.z/hy-.05)*5.,0.,1.));}
 o=1.-.8*o;float d=clamp(dot(vec3(n,nz),L),0.,1.)*o;vec3 h=normalize(L+vec3(0.,0.,1.));float s=pow(clamp(dot(vec3(n,nz),h),0.,1.),6.+70.*g)*g*o,fr=pow(1.-nz,2.)*clamp(.1-dot(n,L.xy),0.,1.);
 vec3 I=K*(vec3(.2,.21,.28)+lc*d*3.1)+s*lc*(.3+K)*2.1+fr*vec3(.16,.24,.42)*(.3+K*2.);I=mix(vec3(dot(I,vec3(.3,.59,.11))),I,1.25)+K*e*(3.+feu*4.);I=max(I,0.);
 I+=vec3(1.,.95,.85)*blanc;I=pow(clamp(I/(1.+I*.28),0.,1.),vec3(1./2.2));gl_FragColor=vec4(I,1.)*k.a*al;}`,
  init() {
    if (this.vu) return this.gl; this.vu = 1; if (Save.d.reg.cpu) return null;
    try {
      const cv = this.cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
      const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, this.VS], [gl.FRAGMENT_SHADER, this.FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p); this.u = {}; for (const n of ['C', 'D', 'F', 'n', 'rg', 'a', 'b', 'px', 'f', 'feu', 'blanc', 'al', 'l', 'lc']) this.u[n] = gl.getUniformLocation(p, n); gl.uniform1i(this.u.C, 0); gl.uniform1i(this.u.D, 1); gl.uniform1i(this.u.F, 2); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.max = gl.getParameter(gl.MAX_TEXTURE_SIZE); this.l = []; cv.addEventListener('webglcontextlost', () => { this.gl = null; for (const k in Sculptures.p) Sculptures.p[k].T = null; }); return this.gl = gl;
    } catch (e) { console.warn('Maîtres sans relief :', e.message); return this.gl = null; }
  },
  /* seules les cinq dernières planches utiles restent sur la carte graphique */
  charge(P) {
    const gl = this.gl, i = this.l.indexOf(P); if (P.T) { if (i > 0) { this.l.splice(i, 1); this.l.unshift(P); } return true; } if (P.d.width > this.max) return false; while (this.l.length > 4) { const Q = this.l.pop(); for (const t of Q.T || []) gl.deleteTexture(t); Q.T = null; }
    P.T = [P.i, P.d, P.f].map(s => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); return t; }); if (i < 0) this.l.unshift(P); return true;
  },
  rendre(P, q, li, z, feu, blanc) {
    const gl = this.init(); if (!gl || gl.isContextLost() || !this.charge(P)) return null; const u = this.u, cv = this.cv; if (cv.width !== P.w || cv.height !== P.h) { cv.width = P.w; cv.height = P.h; } gl.viewport(0, 0, P.w, P.h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, P.T[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, P.T[1]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, P.T[2]);
    const B = P.B; gl.uniform2f(u.a, q[0] % 4, q[0] >> 2); gl.uniform2f(u.b, q[1] % 4, q[1] >> 2); gl.uniform1f(u.f, q[2]); gl.uniform1f(u.n, q[3] || 0); gl.uniform1f(u.rg, P.rg); gl.uniform2f(u.px, 1 / (B[1] - B[0]), 1 / (B[3] - B[2])); gl.uniform1f(u.feu, feu); gl.uniform1f(u.blanc, blanc); gl.uniform1f(u.al, 1); gl.uniform3f(u.l, Math.cos(li), Math.sin(li), z); gl.uniform3f(u.lc, 1.05, .9, .7); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
  },
};
const Sculptures = {
  p: {}, att: {}, dem: {}, brut: {}, quand: {},
  /* demande une planche, puis prévient quand elle est prête */
  demande(k, f) { if (this.p[k]) { if (f) f(); return; } if (f) (this.att[k] = this.att[k] || []).push(f); this.quand[k] = this.quand[k] || performance.now(); const b = this.brut[k]; if (b) { delete this.brut[k]; return this.recu(...b); } if (this.dem[k]) return; this.dem[k] = 1; const s = document.createElement('script'); s.src = 'img/' + k + '.js?v=41'; s.onerror = () => { s.remove(); /* pas de réseau : on réessaiera plus tard */ setTimeout(() => { this.dem[k] = 0; }, 8000); }; document.head.append(s); },
  recu(k, B, w, h, uri, rel, flo, rg) { /* arrivée en avance : on garde le fichier, l'image ne prendra de la place que le jour où elle sert */ if (!this.quand[k]) { this.brut[k] = [k, B, w, h, uri, rel, flo, rg]; if (this.pre) this.pre(); return; } const i = new Image(), d = new Image(), f = flo ? new Image() : null; let n = flo ? 3 : 2; const pret = () => { if (--n) return; this.p[k] = { i, d, f, rg, B, w, h }; for (const g of this.att[k] || []) g(); delete this.att[k]; }; i.onload = d.onload = pret; if (f) { f.onload = pret; f.src = flo; } i.src = uri; d.src = rel; },
  /* les planches des prochains étages d'abord, puis les autres, une par une, pendant qu'il ne se passe rien */
  toutes() { /* les maîtres de l'Infini, bien plus nombreux, ne se chargent qu'à l'approche de leur étage */ const l = [...BOSS, 'corps']; const suite = () => { const k = l.shift(); if (!k) { this.pre = null; return; } if (this.dem[k]) return suite(); let ok = 0; const va = this.pre = () => { if (ok) return; ok = 1; setTimeout(suite, 700); }; setTimeout(va, 15000); this.demande(k); delete this.quand[k]; }; suite(); },
  /* ne garde que les maîtres de l'Infini présents et les deux derniers vus */
  range(la) { const l = this.vus9 = [...new Set([...la.filter(k => BOSS_INF.includes(k)), ...(this.vus9 || [])])]; for (const k of l.splice(Math.max(4, la.length))) { const P = this.p[k]; if (!P) continue; delete this.p[k]; delete this.dem[k]; delete this.quand[k]; } },
  /* pas encore là : l'ancien dessin ne sert que si l'attente dure */
  attend(k) { this.demande(k); return performance.now() - this.quand[k] < 900; },
  /* pose du moment : [image, image suivante, part de la suivante, numéro du passage]. Tout s'enchaîne : la marche rejoint l'appui avant la préparation, le coup revient à la marche */
  pose(m, an, ph, t, pr, fr) {
    const marche = u => { u = (u % 10 + 10) % 10; const i = Math.floor(u) % 10; return [i, (i + 1) % 10, u - Math.floor(u), i]; }, passe = (i, f) => [i < 11 ? i === 10 ? 0 : i : i === 16 ? 13 : i - 1, i === 16 ? 0 : i, borne(f, 0, 1), i], suite = (l, v) => { const u = borne(v, 0, .999) * l.length, i = l[Math.floor(u)]; return i < 0 ? passe(-i, 1 - u % 1) : passe(i, u % 1); }, dt = borne(t - (an.wt ?? t), 0, .05); an.wt = t; if (an.w === undefined) an.w = 0;
    if (pr > 0) { if (!an.wp) { an.wp = 1; an.w0 = (an.w % 10 + 10) % 10; } const vers = an.w0 > 5 ? 10 : 0, c = an.w0 % 10 ? .16 : 0; an.w = 0; if (pr < c) return marche(lerp(an.w0, vers, pr / c)); return suite([10, 11, 12], (pr - c) / (1 - c)); } an.wp = 0;
    if (fr) { const k = m.fr0 = Math.max(m.fr0 && m.fr0 >= m.fr ? m.fr0 : 0, m.fr), v = 1 - m.fr / k; an.w = 0; return v < .3 ? suite([13, 14, 15], v / .3) : v < .5 ? passe(15, 1) : suite([-15, -14, 16], (v - .5) / .5); } m.fr0 = 0;
    const A = FOULEE[m.k]; if (!A || an.n === undefined) return marche((m.s === 'saut' ? t * 15 : ph + t * (VIF[m.k] || 0)) / TAU * 10);
    /* chaque pied reste posé là où il touche le sol : la foulée suit exactement la distance parcourue. À l'arrêt, il ramène les pieds sous lui */
    const d = an.d - (an.wd ?? an.d); an.wd = an.d; if (m.s === 'saut') an.w += dt * 24; else if (d > .05) an.w += Math.min(d / (4 * A * m.r) * 10, 27 * dt); else { const q = Math.round(an.w / 5) * 5; an.w += borne(q - an.w, -dt * 9, dt * 9); } return marche(an.w);
  },
  /* image éclairée, précédée de son ombre portée au sol, du côté opposé à la lumière */
  dessine(R, c, P, r, q, al, blanc, li, d, feu) {
    const B = P.B, x = B[0] * r, y = B[2] * r, W = (B[1] - B[0]) * r, H = (B[3] - B[2]) * r, z = borne(1.5 - d / (r * 7), .5, 1.5); let I = R.reduit ? null : Atelier.rendre(P, q, li, z, feu, blanc ? .55 : 0), sx = 0, sy = 0; if (!I) { I = P.i; const n = q[2] > .5 ? q[1] : q[0]; sx = n % 4 * P.w; sy = (n >> 2) * P.h; }
    if (al > .5 && !R.nu) { const w = Math.ceil(P.w / 4), h = Math.ceil(P.h / 4), O = this.om = this.om || toileVide(8, 8); if (O.width < w || O.height < h) { O.width = Math.max(O.width, w); O.height = Math.max(O.height, h); } const o = O.getContext('2d'); { o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, O.width, O.height); o.drawImage(I, sx, sy, P.w, P.h, 0, 0, w, h); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#000'; o.fillRect(0, 0, w, h); }
      for (let i = 1; i < 6; i++) { const l = i * .075 * r / z * 1.1; c.globalAlpha = al * .2; c.drawImage(O, 0, 0, w, h, x - Math.cos(li) * l, y - Math.sin(li) * l, W, H); } }
    c.globalAlpha = al; const lis = c.imageSmoothingQuality; c.imageSmoothingQuality = 'high'; c.drawImage(I, sx, sy, P.w, P.h, x, y, W, H); c.imageSmoothingQuality = lis; if (blanc && I === P.i) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * .5; c.drawImage(I, sx, sy, P.w, P.h, x, y, W, H); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = al;
  },
};
/* le long corps du Léviathan : une seule peau continue, courbée le long de sa trace et éclairée point par point */
const lerp = (a, b, u) => a + (b - a) * u, Ruban = {
  T: 720,
  VS: 'attribute vec2 p,q,g;varying vec2 v,w,k;uniform vec4 z;void main(){v=q;w=p;k=g;gl_Position=vec4((p.x-z.x)*z.z-1.,1.-(p.y-z.y)*z.z,0.,1.);}',
  FS: `precision highp float;varying vec2 v,w,k;uniform sampler2D C,D;uniform vec3 l;uniform float r,blanc,t;
void main(){vec4 c=texture2D(C,v);if(c.a<.01)discard;float y=clamp(v.y,.003,.997)*.25;vec3 K=pow(c.rgb/c.a,vec3(2.2));vec2 n=vec2(texture2D(D,vec2(v.x,y)).r,texture2D(D,vec2(v.x,y+.25)).r)*2.-1.;float e=texture2D(D,vec2(v.x,y+.5)).r,g=texture2D(D,vec2(v.x,y+.75)).r,nz=sqrt(max(.02,1.-dot(n,n)));
vec2 a=normalize(k);n=vec2(n.x*a.x-n.y*a.y,n.x*a.y+n.y*a.x);vec2 o=(l.xy-w)/r;float m=length(o);vec3 L=normalize(vec3(o/max(m,.01),clamp(1.5-m/7.,.5,1.5))),lc=vec3(1.05,.9,.7);float d=clamp(dot(vec3(n,nz),L),0.,1.);vec3 h=normalize(L+vec3(0.,0.,1.));float s=pow(clamp(dot(vec3(n,nz),h),0.,1.),6.+70.*g)*g,f=pow(1.-nz,2.)*clamp(.1-dot(n,L.xy),0.,1.);
vec3 I=K*(vec3(.2,.21,.28)+lc*d*3.1)+s*lc*(.3+K)*2.1+f*vec3(.16,.24,.42)*(.3+K*2.);I=mix(vec3(dot(I,vec3(.3,.59,.11))),I,1.25)+K*e*(3.4+1.6*sin(t*3.-v.x*22.));I=max(I,0.)+vec3(1.,.95,.85)*blanc;gl_FragColor=vec4(pow(clamp(I/(1.+I*.28),0.,1.),vec3(1./2.2)),1.)*c.a;}`,
  init(P) {
    if (this.vu) return this.gl; this.vu = 1; if (Save.d.reg.cpu) return null;
    try {
      const cv = this.cv = document.createElement('canvas'); cv.width = cv.height = this.T; const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < P.w) return null;
      const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, this.VS], [gl.FRAGMENT_SHADER, this.FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } ['p', 'q', 'g'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
      this.u = {}; for (const n of ['C', 'D', 'z', 'l', 'r', 'blanc', 't']) this.u[n] = gl.getUniformLocation(p, n); gl.uniform1i(this.u.C, 0); gl.uniform1i(this.u.D, 1); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 24, i * 8); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, this.T, this.T); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      [P.i, P.d].forEach((s, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); });
      cv.addEventListener('webglcontextlost', () => { this.gl = null; }); return this.gl = gl;
    } catch (e) { console.warn('Léviathan sans relief :', e.message); return this.gl = null; }
  },
  /* courbe douce qui passe par le centre de chaque morceau du corps : [x, y, rayon, direction vers la queue] */
  courbe(T, n = 7) { const O = [], g = i => T[borne(i, 0, T.length - 1)], cr = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); for (let i = 0; i < T.length - 1; i++) for (let j = 0; j < n || i === T.length - 2 && j === n; j++) { const u = j / n, P = [g(i - 1), g(i), g(i + 1), g(i + 2)]; O.push([cr(P[0].x, P[1].x, P[2].x, P[3].x, u), cr(P[0].y, P[1].y, P[2].y, P[3].y, u), lerp(P[1].r, P[2].r, u), 0]); } for (let i = 0; i < O.length; i++) { const a = O[Math.max(0, i - 1)], b = O[Math.min(O.length - 1, i + 1)]; O[i][3] = Math.atan2(b[1] - a[1], b[0] - a[0]); } return O; },
  dessine(R, c, P, T, al, blanc, li, r, t) {
    const O = this.courbe(T), N = O.length - 1, e = P.B[3], gl = R.reduit ? null : this.init(P); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of O) { x0 = Math.min(x0, q[0] - q[2] * e); y0 = Math.min(y0, q[1] - q[2] * e); x1 = Math.max(x1, q[0] + q[2] * e); y1 = Math.max(y1, q[1] + q[2] * e); } const D = Math.max(x1 - x0, y1 - y0), ombre = 'rgba(0,0,0,.16)';
    /* ombre au sol, du côté opposé à la lumière */
    c.save(); c.lineCap = 'round'; c.strokeStyle = ombre; c.globalAlpha = al; for (let k = 1; k < 5; k++) { c.beginPath(); const G = [[], []]; for (let i = 0; i <= N; i++) { const q = O[i], u = q[0] - li[0], v = q[1] - li[1], l = Math.hypot(u, v) || 1, d = k * .12 * r, X = q[0] + u / l * d, Y = q[1] + v / l * d, w = q[2] * .98; G[0].push([X - Math.sin(q[3]) * w, Y + Math.cos(q[3]) * w]); G[1].push([X + Math.sin(q[3]) * w, Y - Math.cos(q[3]) * w]); } for (const [x, y] of [...G[0], ...G[1].reverse()]) c.lineTo(x, y); c.fillStyle = ombre; c.fill('nonzero'); } c.restore();
    c.globalAlpha = al; const lis = c.imageSmoothingQuality; c.imageSmoothingQuality = 'high';
    if (gl && !gl.isContextLost()) {
      const V = new Float32Array((N + 1) * 12); for (let j = 0; j <= N; j++) { const i = N - j, q = O[i], s = Math.sin(q[3]), k = Math.cos(q[3]), w = q[2] * e; V.set([q[0] + s * w, q[1] - k * w, i / N, 0, k, s, q[0] - s * w, q[1] + k * w, i / N, 1, k, s], j * 12); }
      const u = this.u; gl.uniform4f(u.z, x0, y0, 2 / D, 0); gl.uniform3f(u.l, li[0], li[1], 1); gl.uniform1f(u.r, r); gl.uniform1f(u.t, t); gl.uniform1f(u.blanc, blanc ? .55 : 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2); const e2 = this.T / D, W = x1 - x0, H = y1 - y0; c.drawImage(this.cv, 0, 0, W * e2, H * e2, x0, y0, W, H);
    } else for (let i = N - 1; i >= 0; i--) { const a = O[i], b = O[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = a[2] * e; c.save(); c.translate(a[0], a[1]); c.rotate(a[3]); c.drawImage(P.i, i / N * P.w, 0, P.w / N, P.h, -.6, -w, l * 1.35 + 1.2, w * 2); c.restore(); }
    c.imageSmoothingQuality = lis;
  },
};
/* longueur du pas de chaque maître, en rayons (la même que dans outils/maitres) */
const FOULEE = { sphinx: .3, forgeron: .24, croco: .2, geode: .2, chene: .2, crabroi: .2, fenrir: .38, samourai: .28, scolo: .2, minotaure: .4, roi: .34, broyeur: .27, hydre: .24, horloger: .2, matriarche: .21, scorpion: .2, cavalier: .4, mammouth: .2, tortue: .2 };
/* ceux qui bougent même à l'arrêt (flammes, tentacules, ailes…) */
const VIF = { chauve: 4.4, meduse: 1.7, faucheuse: 1.5, guepe: 6, phenix: 3.6, grandoeil: 1.4, sphinx: .7, forgeron: .7, croco: .6, geode: .5, chene: .7, crabroi: .7, fenrir: .8, samourai: .6, scolo: .9, mante: 2.4, roc: 4.2, gorgone: 2.4, mammouth: .6, tortue: .5, soleil: 2.2, neant: 1.8, kraken: 1.7, dragon: 1.5, hydre: 1.7, horloger: .8, cavalier: 3, serpent: 2, scorpion: .8, eteigneur: .9, roi: .8, minotaure: .7, matriarche: .5, broyeur: .5 };
for (const k of [...BOSS, ...BOSS_INF]) {
  const vieux = BETES[k] || (() => { }); delete AJUSTE[k]; YEUX[k] = false;
  BETES[k] = function (o) {
    const { c, r, m, t, ph, pr, fr, al, blanc, li } = o, P = Sculptures.p[k]; if (!P || m.nt) { if (!P && Sculptures.attend(k)) return; return vieux.call(this, o); }
    const q = m.qp = Sculptures.pose(m, o.an, ph, t, pr, fr), M = Jeu.M, L = m.id !== 3 && M && M.lant ? M.lampe(m.x, m.y) : null, d = L ? dist(L.x, L.y, m.x, m.y) : r * 3, feu = pr ? pr : fr ? .8 : .12 + .12 * Math.sin(t * 2.3);
    if (k === 'serpent') {
      const A = Sculptures.p.corps; if (!A) { if (Sculptures.attend('corps')) return; return vieux.call(this, o); }
      let T = m.tr; c.save(); if (T) { c.rotate(-m.a); c.translate(-m.x, -m.y); } else { const Q = TRAINS.serpent; T = [{ x: 0, y: 0, r }]; for (let i = 0; i < Q.n; i++) { const a = T[i], u = r * Q.r(i / (Q.n - 1)), l = (a.r + u) * Q.e, g = Math.PI + Math.sin(i * .55) * 1.25; T.push({ x: a.x + Math.cos(g) * l, y: a.y + Math.sin(g) * l, r: u }); } }
      Ruban.dessine(this, c, A, T, al, blanc, m.tr && L ? [L.x, L.y] : [T[0].x + Math.cos(li + (m.tr ? m.a : 0)) * r * 6, T[0].y + Math.sin(li + (m.tr ? m.a : 0)) * r * 6], r, t); c.restore();
    }
    Sculptures.dessine(this, c, P, r, q, al, blanc, li, d, feu);
  };
}
/* jamais de contour autour d'un maître : sa pose, ses yeux et les zones au sol annoncent ses coups */
{ const contour = Rendu.prototype.contour; Rendu.prototype.contour = function (c, m, M) { if (MONSTRES[m.k].boss) return; return contour.call(this, c, m, M); }; }
{ const portrait = UI.portrait; UI.portrait = function (cv, k) { portrait.call(this, cv, k); if ((BOSS.includes(k) || BOSS_INF.includes(k)) && !Sculptures.p[k]) { const f = () => { if (!cv.isConnected) return; const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); portrait.call(this, cv, k); }; if (k === 'serpent') Sculptures.demande('corps', () => Sculptures.demande(k, f)); else Sculptures.demande(k, f); } }; }
addEventListener('load', () => setTimeout(() => Sculptures.toutes(), 2500));
