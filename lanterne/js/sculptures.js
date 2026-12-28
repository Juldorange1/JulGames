/* Version 21 : les maîtres sont de vraies sculptures (voir outils/maitres). Chaque planche a 16 poses, 10 pas de marche, 4 temps de préparation
   et 2 images de coup, avec ses couleurs d'un côté et son relief de l'autre. La carte graphique les éclaire en direct depuis la lanterne la plus proche :
   volumes, reflets et ombres tournent avec la lumière. Sans carte graphique, les couleurs seules suffisent. Aucun contour. */
'use strict';
const Atelier = {
  /* un petit atelier de lumière à part, qui rend une créature à la fois */
  VS: 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}',
  FS: `precision highp float;varying vec2 v;uniform sampler2D C,D;uniform vec2 a,b,px;uniform float f,feu,blanc,al;uniform vec3 l,lc;
vec4 col(vec2 q){return texture2D(C,q);}
vec2 S(vec2 o,vec2 u){return (o+clamp(u,.003,.997))*.25;}
float R(float x,vec2 q){return texture2D(D,vec2((q.x+x)*.5,q.y*.66667)).r;}
float B(float x,vec2 q){return texture2D(D,vec2((q.x+x)*.25,.66667+q.y*.33333)).r;}
float H(vec2 u){return mix(B(0.,S(a,u)),B(0.,S(b,u)),f)*1.8;}
void main(){
 vec2 A=S(a,v),E=S(b,v);vec4 k=mix(col(A),col(E),f);if(k.a<.01){gl_FragColor=vec4(0.);return;}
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
      gl.useProgram(p); this.u = {}; for (const n of ['C', 'D', 'a', 'b', 'px', 'f', 'feu', 'blanc', 'al', 'l', 'lc']) this.u[n] = gl.getUniformLocation(p, n); gl.uniform1i(this.u.C, 0); gl.uniform1i(this.u.D, 1); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.max = gl.getParameter(gl.MAX_TEXTURE_SIZE); this.l = []; cv.addEventListener('webglcontextlost', () => { this.gl = null; for (const k in Sculptures.p) Sculptures.p[k].T = null; }); return this.gl = gl;
    } catch (e) { console.warn('Maîtres sans relief :', e.message); return this.gl = null; }
  },
  /* seules les cinq dernières planches utiles restent sur la carte graphique */
  charge(P) {
    const gl = this.gl, i = this.l.indexOf(P); if (P.T) { if (i > 0) { this.l.splice(i, 1); this.l.unshift(P); } return true; } if (P.d.width > this.max) return false; while (this.l.length > 4) { const Q = this.l.pop(); for (const t of Q.T || []) gl.deleteTexture(t); Q.T = null; }
    P.T = [P.i, P.d].map(s => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); return t; }); if (i < 0) this.l.unshift(P); return true;
  },
  rendre(P, q, li, z, feu, blanc) {
    const gl = this.init(); if (!gl || gl.isContextLost() || !this.charge(P)) return null; const u = this.u, cv = this.cv; if (cv.width !== P.w || cv.height !== P.h) { cv.width = P.w; cv.height = P.h; } gl.viewport(0, 0, P.w, P.h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, P.T[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, P.T[1]);
    const B = P.B; gl.uniform2f(u.a, q[0] % 4, q[0] >> 2); gl.uniform2f(u.b, q[1] % 4, q[1] >> 2); gl.uniform1f(u.f, q[2]); gl.uniform2f(u.px, 1 / (B[1] - B[0]), 1 / (B[3] - B[2])); gl.uniform1f(u.feu, feu); gl.uniform1f(u.blanc, blanc); gl.uniform1f(u.al, 1); gl.uniform3f(u.l, Math.cos(li), Math.sin(li), z); gl.uniform3f(u.lc, 1.05, .9, .7); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
  },
};
const Sculptures = {
  p: {}, att: {}, dem: {}, brut: {}, quand: {},
  /* demande une planche, puis prévient quand elle est prête */
  demande(k, f) { if (this.p[k]) { if (f) f(); return; } if (f) (this.att[k] = this.att[k] || []).push(f); this.quand[k] = this.quand[k] || performance.now(); const b = this.brut[k]; if (b) { delete this.brut[k]; return this.recu(...b); } if (this.dem[k]) return; this.dem[k] = 1; const s = document.createElement('script'); s.src = 'img/' + k + '.js?v=24'; s.onerror = () => { s.remove(); /* pas de réseau : on réessaiera plus tard */ setTimeout(() => { this.dem[k] = 0; }, 8000); }; document.head.append(s); },
  recu(k, B, w, h, uri, rel) { /* arrivée en avance : on garde le fichier, l'image ne prendra de la place que le jour où elle sert */ if (!this.quand[k]) { this.brut[k] = [k, B, w, h, uri, rel]; if (this.pre) this.pre(); return; } const i = new Image(), d = new Image(); let n = 2; i.onload = d.onload = () => { if (--n) return; this.p[k] = { i, d, B, w, h }; for (const f of this.att[k] || []) f(); delete this.att[k]; }; i.src = uri; d.src = rel; },
  /* les planches des prochains étages d'abord, puis les autres, une par une, pendant qu'il ne se passe rien */
  toutes() { const l = [...BOSS, 'anneau']; const suite = () => { const k = l.shift(); if (!k) { this.pre = null; return; } if (this.dem[k]) return suite(); let ok = 0; const va = this.pre = () => { if (ok) return; ok = 1; setTimeout(suite, 700); }; setTimeout(va, 15000); this.demande(k); delete this.quand[k]; }; suite(); },
  /* pas encore là : l'ancien dessin ne sert que si l'attente dure */
  attend(k) { this.demande(k); return performance.now() - this.quand[k] < 900; },
  /* pose du moment : [image, image suivante, part de la suivante] */
  pose(m, ph, t, pr, fr) {
    if (pr > 0) { const u = Math.min(3.999, pr * 4), i = Math.floor(u); return [i ? 9 + i : 0, 10 + i, u - i]; } if (fr) { const k = m.fr0 = Math.max(m.fr0 && m.fr0 >= m.fr ? m.fr0 : 0, m.fr), u = borne((1 - m.fr / k) * 4, 0, 1); return [14, 15, u]; } m.fr0 = 0;
    const v = VIF[m.k] || 0, u = (((m.s === 'saut' ? t * 15 : ph + t * v) / TAU * 10) % 10 + 10) % 10, i = Math.floor(u); return [i, (i + 1) % 10, u - i];
  },
  /* les anneaux du serpent sont tous pareils : on garde l'image de chacun des 24 angles de lumière */
  anneau(P, li, blanc) { const n = ((Math.round(li / TAU * 24) % 24) + 24) % 24, C = P.an = P.an || {}, k = blanc ? n + 24 : n; if (C[k]) return C[k]; const I = Atelier.rendre(P, [0, 0, 0], n * TAU / 24, .9, 0, blanc ? .55 : 0); if (!I) return null; const t = C[k] = toileVide(P.w, P.h); t.getContext('2d').drawImage(I, 0, 0); return t; },
  /* image éclairée, précédée de son ombre portée au sol, du côté opposé à la lumière */
  dessine(R, c, P, r, q, al, blanc, li, d, feu) {
    const B = P.B, x = B[0] * r, y = B[2] * r, W = (B[1] - B[0]) * r, H = (B[3] - B[2]) * r, fixe = P === this.p.anneau, z = fixe ? .9 : borne(1.5 - d / (r * 7), .5, 1.5); let I = R.reduit ? null : fixe ? this.anneau(P, li, blanc) : Atelier.rendre(P, q, li, z, feu, blanc ? .55 : 0), sx = 0, sy = 0; if (!I) { I = P.i; const n = q[2] > .5 ? q[1] : q[0]; sx = n % 4 * P.w; sy = (n >> 2) * P.h; }
    if (al > .5 && !R.nu) { const w = Math.ceil(P.w / 4), h = Math.ceil(P.h / 4), O = fixe ? this.oa = this.oa || toileVide(w, h) : this.om = this.om || toileVide(8, 8); if (O.width < w || O.height < h) { O.width = Math.max(O.width, w); O.height = Math.max(O.height, h); } const o = O.getContext('2d'); if (!fixe || !O.fait) { O.fait = fixe; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, O.width, O.height); o.drawImage(I, sx, sy, P.w, P.h, 0, 0, w, h); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#000'; o.fillRect(0, 0, w, h); }
      for (let i = 1; i < 6; i += fixe ? 2 : 1) { const l = i * .075 * r / z * 1.1; c.globalAlpha = al * .2; c.drawImage(O, 0, 0, w, h, x - Math.cos(li) * l, y - Math.sin(li) * l, W, H); } }
    c.globalAlpha = al; const lis = c.imageSmoothingQuality; c.imageSmoothingQuality = 'high'; c.drawImage(I, sx, sy, P.w, P.h, x, y, W, H); c.imageSmoothingQuality = lis; if (blanc && I === P.i) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * .5; c.drawImage(I, sx, sy, P.w, P.h, x, y, W, H); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = al;
  },
};
/* ceux qui bougent même à l'arrêt (flammes, tentacules, ailes…) */
const VIF = { soleil: 2.2, neant: 1.8, kraken: 1.7, dragon: 1.5, hydre: 1.7, horloger: .8, cavalier: 3, serpent: 2, scorpion: .8, eteigneur: .9, roi: .8, minotaure: .7, matriarche: .5, broyeur: .5 };
for (const k of BOSS) {
  const vieux = BETES[k]; delete AJUSTE[k]; YEUX[k] = false;
  BETES[k] = function (o) {
    const { c, r, m, t, ph, pr, fr, al, blanc, li } = o, P = Sculptures.p[k]; if (!P || m.nt) { if (!P && Sculptures.attend(k)) return; return vieux.call(this, o); }
    const q = m.qp = Sculptures.pose(m, ph, t, pr, fr), M = Jeu.M, L = m.id !== 3 && M && M.lant ? M.lampe(m.x, m.y) : null, d = L ? dist(L.x, L.y, m.x, m.y) : r * 3, feu = pr ? pr : fr ? .8 : .12 + .12 * Math.sin(t * 2.3);
    if (k === 'serpent') {
      const A = Sculptures.p.anneau; if (!A) { if (Sculptures.attend('anneau')) return; return vieux.call(this, o); }
      let T = m.tr; c.save(); const la = T ? li + m.a : li; if (T) { c.rotate(-m.a); c.translate(-m.x, -m.y); } else { const Q = TRAINS.serpent; T = [{ x: 0, y: 0, r }]; for (let i = 0; i < Q.n; i++) { const a = T[i], u = r * Q.r(i / (Q.n - 1)), l = (a.r + u) * Q.e, g = Math.PI + Math.sin(i * .55) * 1.25; T.push({ x: a.x + Math.cos(g) * l, y: a.y + Math.sin(g) * l, r: u }); } }
      for (let i = T.length - 1; i > 0; i--) { const u = T[i], a = Math.atan2(T[i - 1].y - u.y, T[i - 1].x - u.x); c.save(); c.translate(u.x, u.y); c.rotate(a); Sculptures.dessine(this, c, A, u.r, [0, 0, 0], al, blanc, la - a, d, 0); c.restore(); } c.restore();
    }
    Sculptures.dessine(this, c, P, r, q, al, blanc, li, d, feu);
  };
}
/* jamais de contour autour d'un maître : sa pose, ses yeux et les zones au sol annoncent ses coups */
{ const contour = Rendu.prototype.contour; Rendu.prototype.contour = function (c, m, M) { if (MONSTRES[m.k].boss) return; return contour.call(this, c, m, M); }; }
{ const portrait = UI.portrait; UI.portrait = function (cv, k) { portrait.call(this, cv, k); if (BOSS.includes(k) && !Sculptures.p[k]) { const f = () => { if (!cv.isConnected) return; const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); portrait.call(this, cv, k); }; if (k === 'serpent') Sculptures.demande('anneau', () => Sculptures.demande(k, f)); else Sculptures.demande(k, f); } }; }
addEventListener('load', () => setTimeout(() => Sculptures.toutes(), 2500));
