const GFX = (() => {
  let on = localStorage.getItem('dp-gfx') !== '0';
  const REV = parseInt(THREE.REVISION, 10);
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  quadScene.add(quad);
  const VS = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const NOISE = `float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.55+ns(p*2.13+7.1)*.29+ns(p*4.37+3.7)*.16;}`;
  const triOn = { value: 1 };
  const level = () => {
    const v = on ? fxTier() : 3;
    triOn.value = v < 2 ? 1 : 0;
    return v;
  };
  const pass = (frag, uniforms, extra) => new THREE.ShaderMaterial(Object.assign({ uniforms, vertexShader: VS, fragmentShader: frag, depthTest: false, depthWrite: false, toneMapped: false }, extra));
  function blit(renderer, mat, target) {
    const prev = renderer.getRenderTarget(), clear = renderer.autoClear;
    quad.material = mat;
    renderer.autoClear = false;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCam);
    renderer.setRenderTarget(prev);
    renderer.autoClear = clear;
  }

  const noiseTex = (() => {
    const n = 128, data = new Uint8Array(n * n * 4), lat = [];
    let s = 9301;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (const f of [8, 16, 32]) for (let c = 0; c < 2; c++) lat.push({ f, v: Float32Array.from({ length: f * f }, rnd) });
    for (const f of [32, 64]) lat.push({ f, v: Float32Array.from({ length: f * f }, rnd) });
    const at = (l, x, y) => {
      const f = l.f, u = (x / n) * f, v = (y / n) * f, i = u | 0, j = v | 0;
      let a = u - i, b = v - j;
      a = a * a * (3 - 2 * a);
      b = b * b * (3 - 2 * b);
      const i1 = (i + 1) % f, j1 = (j + 1) % f;
      return (l.v[j * f + i] * (1 - a) + l.v[j * f + i1] * a) * (1 - b) + (l.v[j1 * f + i] * (1 - a) + l.v[j1 * f + i1] * a) * b;
    };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const k = (y * n + x) * 4;
      for (let c = 0; c < 2; c++) data[k + c] = (at(lat[c], x, y) * 0.5 + at(lat[2 + c], x, y) * 0.3 + at(lat[4 + c], x, y) * 0.2) * 255;
      data[k + 2] = (at(lat[6], x, y) * 0.6 + at(lat[7], x, y) * 0.4) * 255;
      data[k + 3] = 255;
    }
    const t = new THREE.DataTexture(data, n, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapNearestFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  })();

  function sky(renderer, scene) {
    const rt = new THREE.WebGLRenderTarget(1024, 256, { depthBuffer: false });
    rt.texture.wrapS = THREE.RepeatWrapping;
    const u = { uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0, 0.4, -1) }, uCover: { value: 0.5 }, uCloud: { value: new THREE.Color(1, 1, 1) }, uStar: { value: 0 } };
    const bakeMat = pass(`uniform vec3 uTop,uBot,uSunC,uSun,uCloud;uniform float uCover,uStar;varying vec2 vU;${NOISE}
float dens(vec3 p){float h=(p.y-1.)/.7;return clamp((fbm(p*vec3(1.5,2.2,1.5)+vec3(3.,0.,1.))-(1.-uCover*.72))*4.2,0.,1.)*smoothstep(0.,.25,h)*smoothstep(1.,.45,h);}
void main(){float y=vU.y*1.1-.1,a=vU.x*6.2831853;float r=sqrt(max(0.,1.-y*y));vec3 d=vec3(sin(a)*r,y,-cos(a)*r);
float m=1./(max(y,0.)+.09);vec3 c=mix(uTop,uBot,1.-exp(-m*.18));
float mu=dot(d,uSun),g=.9;c*=.92+.1*(1.+mu*mu)*.75;
float mie=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);c+=uSunC*min(mie*.008,.42);c+=uSunC*smoothstep(.9982,.999,mu)*.8;
if(uStar>0.){vec3 q=floor(d*90.);c+=uStar*step(.9965,hs(q))*smoothstep(.02,.3,y)*(.4+.6*hs(q+3.));}
if(y>.015){float al=0.,lit=0.;for(int i=0;i<14;i++){float h=1.+.7*(float(i)+hs(d*431.))/14.;vec3 p=d*(h/(y+.12));float k=dens(vec3(p.x,h,p.z));if(k>.01){float s=dens(vec3(p.x,h,p.z)+uSun*vec3(.22,.16,.22));float e=(1.-al)*k*.42;lit+=e*(.5+.5*exp(-s*2.2)+.12*(h-1.));al+=e;}}
vec3 cc=uCloud*(lit/max(al,.001))+uSunC*pow(max(mu,0.),14.)*.12;c=mix(c,mix(uBot,cc,exp(-m*.05)),al*smoothstep(.015,.14,y));}
gl_FragColor=vec4(c+(hs(d*977.)-.5)/160.,1.);}`, u);
    const mat = new THREE.ShaderMaterial({ uniforms: { tSky: { value: rt.texture }, uRot: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) } }, side: THREE.DoubleSide, depthWrite: false, toneMapped: false,
      vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `uniform sampler2D tSky;uniform float uRot;uniform vec3 uTint;varying vec3 vD;void main(){vec3 d=normalize(vD);gl_FragColor=vec4(texture2D(tSky,vec2(atan(d.x,-d.z)/6.2831853+uRot,(max(d.y,-.09)+.1)/1.1)).rgb*uTint,1.);}` });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1000;
    scene.add(mesh);
    const css = (dst, v) => { dst.set(v); if (THREE.ColorManagement.enabled) dst.convertLinearToSRGB(); };
    let lastBake = null;
    renderer.domElement.addEventListener('webglcontextrestored', () => setTimeout(() => { if (lastBake) api.bake(lastBake); }, 60));
    const api = {
      mesh, mat, sun: u.uSun.value, dir: new THREE.Vector3(),
      bake(o) {
        lastBake = o;
        css(u.uTop.value, o.top);
        css(u.uBot.value, o.bottom);
        css(u.uSunC.value, o.sunColor);
        css(u.uCloud.value, o.cloud || '#ffffff');
        u.uSun.value.fromArray(o.sun).normalize();
        u.uCover.value = o.cover;
        u.uStar.value = o.star || 0;
        blit(renderer, bakeMat, rt);
      },
      turn(v) {
        mat.uniforms.uRot.value = v;
        const a = -v * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), d = u.uSun.value;
        api.dir.set(d.x * c - d.z * s, d.y, d.x * s + d.z * c);
      }
    };
    return api;
  }

  function flare(scene, dir, color, power) {
    const P = [[0, 0.95, 0], [0, 0.34, 1], [0.55, 0.07, 2], [0.85, 0.13, 3], [1.25, 0.05, 2], [1.5, 0.22, 3], [1.9, 0.1, 2]];
    const n = P.length, pos = new Float32Array(n * 12), info = new Float32Array(n * 12), idx = [];
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 4; k++) {
        pos[(i * 4 + k) * 3] = k & 1 ? 1 : -1;
        pos[(i * 4 + k) * 3 + 1] = k & 2 ? 1 : -1;
        info.set(P[i], (i * 4 + k) * 3);
      }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aInfo', new THREE.BufferAttribute(info, 3));
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({ uniforms: { uDir: { value: dir }, uCol: { value: new THREE.Color(color) }, uPow: { value: power } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: `attribute vec3 aInfo;uniform vec3 uDir;varying vec2 vP;varying float vT,vF;
void main(){vec4 s=projectionMatrix*mat4(mat3(viewMatrix))*vec4(uDir,1.);vec2 c=s.xy/max(s.w,.0001);float e=max(abs(c.x),abs(c.y));
vF=s.w>0.?1.-smoothstep(.75,1.35,e):0.;vP=position.xy;vT=aInfo.z;float asp=projectionMatrix[1][1]/projectionMatrix[0][0];float z=aInfo.y*(asp<1.?1.:1.25);
gl_Position=vF>0.?vec4(c*(1.-aInfo.x)+position.xy*z*vec2(asp<1.?1.:1./asp,asp<1.?asp:1.),aInfo.z<1.5?.99999:-.9,1.):vec4(2.,2.,2.,1.);}`,
      fragmentShader: `uniform vec3 uCol;uniform float uPow;varying vec2 vP;varying float vT,vF;
void main(){float r=length(vP);if(r>1.)discard;float k;vec3 c=uCol;
if(vT<.5)k=pow(1.-r,3.)*.55;else if(vT<1.5){float a=atan(vP.y,vP.x);k=pow(1.-r,2.)*(.5+.5*pow(abs(sin(a*4.)),6.));}
else if(vT<2.5){k=(1.-smoothstep(.75,1.,r))*.16;c=mix(uCol,vec3(.5,.9,.8),.5);}
else{k=smoothstep(.72,.9,r)*(1.-smoothstep(.9,1.,r))*.22;c=.5+.5*cos(6.283*(r*3.+vec3(0.,.33,.67)));}
gl_FragColor=vec4(c*k*vF*uPow,1.);}` });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 900;
    scene.add(mesh);
    return { mesh, mat };
  }

  function ribbon(scene, n, width, color) {
    const pos = new Float32Array(n * 6), tan = new Float32Array(n * 6), inf = new Float32Array(n * 4), idx = [], pts = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      inf[i * 4] = -1;
      inf[i * 4 + 2] = 1;
      inf[i * 4 + 1] = inf[i * 4 + 3] = i / (n - 1);
      if (i < n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const geo = new THREE.BufferGeometry();
    const pa = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage), ta = new THREE.BufferAttribute(tan, 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', pa);
    geo.setAttribute('aTan', ta);
    geo.setAttribute('aInfo', new THREE.BufferAttribute(inf, 2));
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({ uniforms: { uCol: { value: new THREE.Color(color) }, uW: { value: width }, uA: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: 'attribute vec3 aTan;attribute vec2 aInfo;uniform float uW;varying vec2 vI;void main(){vec4 v=viewMatrix*vec4(position,1.);vec3 t=mat3(viewMatrix)*aTan;vec3 s=cross(t,v.xyz);float l=length(s);if(l>.0001)v.xyz+=s/l*aInfo.x*uW*(1.-aInfo.y*.85);vI=aInfo;gl_Position=projectionMatrix*v;}',
      fragmentShader: 'uniform vec3 uCol;uniform float uA;varying vec2 vI;void main(){float e=1.-abs(vI.x);float k=smoothstep(0.,.6,e)*pow(1.-vI.y,1.4)*uA;gl_FragColor=vec4(mix(uCol,vec3(1.),smoothstep(.55,1.,e)*.6*(1.-vI.y))*k,1.);}' });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.renderOrder = 20;
    scene.add(mesh);
    let live = false, hold = 0;
    return {
      mesh, mat,
      push(x, y, z, dt) {
        if (!live) {
          for (let i = 0; i < n; i++) { pts[i * 3] = x; pts[i * 3 + 1] = y; pts[i * 3 + 2] = z; }
          live = true;
          hold = 0;
        }
        hold += dt;
        if (hold >= 1 / 60) { hold = 0; pts.copyWithin(3, 0, n * 3 - 3); }
        pts[0] = x;
        pts[1] = y;
        pts[2] = z;
        for (let i = 0; i < n; i++) {
          const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3;
          for (let k = 0; k < 3; k++) {
            pos[i * 6 + k] = pos[i * 6 + 3 + k] = pts[i * 3 + k];
            tan[i * 6 + k] = tan[i * 6 + 3 + k] = pts[a + k] - pts[b + k];
          }
        }
        pa.needsUpdate = ta.needsUpdate = true;
        mesh.visible = true;
      },
      stop() { live = false; mesh.visible = false; }
    };
  }

  function radial(renderer) {
    const slots = [], at = new THREE.Vector2();
    const u = { tS: { value: null }, uC: { value: new THREE.Vector2(0.5, 0.5) }, uK: { value: 0 } };
    const mat = pass('uniform sampler2D tS;uniform vec2 uC;uniform float uK;varying vec2 vU;void main(){vec2 d=(vU-uC);float m=smoothstep(.08,.55,length(d));vec2 s=d*uK*m*.022;vec3 c=vec3(0.);for(int i=0;i<8;i++)c+=texture2D(tS,vU-s*float(i)).rgb;gl_FragColor=vec4(c*.125,1.);}', u, { blending: THREE.NoBlending });
    return {
      k: 0,
      kick(v) { if (v > this.k) this.k = v; },
      step(dt) { this.k = this.k > 0.02 ? this.k * Math.exp(-dt * 5) : 0; },
      draw(slot, x, y, w, h, k, cx, cy) {
        if (k < 0.03 || level() > 1) return;
        const W = Math.floor(w), H = Math.floor(h);
        let t = slots[slot];
        if (!t || t.image.width !== W || t.image.height !== H) {
          if (t) t.dispose();
          t = slots[slot] = new THREE.FramebufferTexture(W, H);
          t.minFilter = t.magFilter = THREE.LinearFilter;
          t.generateMipmaps = false;
        }
        at.set(Math.floor(x), Math.floor(y));
        if (REV >= 165) renderer.copyFramebufferToTexture(t, at);
        else renderer.copyFramebufferToTexture(at, t);
        u.tS.value = t;
        u.uC.value.set(cx, cy);
        u.uK.value = k;
        blit(renderer, mat, null);
      },
      full(k, cx, cy) {
        const c = renderer.domElement;
        this.draw(0, 0, 0, c.width, c.height, k, cx, cy);
      }
    };
  }

  function triplanar(mat, scale, amount, local) {
    const old = mat.onBeforeCompile;
    mat.onBeforeCompile = (s, r) => {
      old.call(mat, s, r);
      s.uniforms.tTri = { value: noiseTex };
      s.uniforms.uTri = triOn;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTp,vTn;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${local ? 'vTp=position;vTn=normal;' : `vec4 tq=vec4(position,1.);vec3 tn=normal;
#ifdef USE_INSTANCING
tq=instanceMatrix*tq;tn=mat3(instanceMatrix)*tn;
#endif
vTp=(modelMatrix*tq).xyz;vTn=mat3(modelMatrix)*tn;`}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tTri;uniform float uTri;varying vec3 vTp,vTn;')
        .replace('#include <map_fragment>', `#include <map_fragment>
if(uTri>.5){vec3 w=pow(abs(normalize(vTn)),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vTp*${scale.toFixed(3)};
vec2 tf=texture2D(tTri,q.zy).rb*w.x+texture2D(tTri,q.xz).rb*w.y+texture2D(tTri,q.xy).rb*w.z;
diffuseColor.rgb*=1.+(tf.x*.62+tf.y*.38-.5)*${(amount * 2).toFixed(3)};}`);
    };
    mat.customProgramCacheKey = () => 'tri' + scale + '_' + amount + (local ? 'l' : 'w');
    return mat;
  }

  function flowTex(kind) {
    const n = 64, d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const px = (x + 0.5) / n * 2 - 1, py = (y + 0.5) / n * 2 - 1, r = Math.hypot(px, py) || 1, k = (y * n + x) * 4;
      let fx, fy;
      if (kind === 'swirl') {
        const q = Math.min(1, r) * 0.8;
        fx = (-py / r) * q + (px / r) * 0.25;
        fy = (px / r) * q + (py / r) * 0.25;
      } else {
        fx = Math.sin(py * Math.PI * 2) * 0.35;
        fy = -0.7 + Math.cos(px * Math.PI * 2) * 0.2;
      }
      d[k] = fx * 127 + 128;
      d[k + 1] = fy * 127 + 128;
      d[k + 2] = Math.min(255, r * 180);
      d[k + 3] = 255;
    }
    const t = new THREE.DataTexture(d, n, n);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = kind === 'swirl' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  }

  function water(kind, o) {
    const mat = new THREE.ShaderMaterial({ uniforms: { tN: { value: noiseTex }, tF: { value: flowTex(kind) }, uT: { value: 0 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uFogR: { value: new THREE.Vector2(1e6, 2e6) }, uDim: { value: 1 }, uS: { value: new THREE.Vector4(o.size, o.wave, o.shore, o.alpha) }, uCen: { value: new THREE.Vector2() } }, transparent: o.alpha < 1, toneMapped: false,
      vertexShader: 'varying vec3 vW;varying float vZ;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 v=viewMatrix*w;vZ=-v.z;gl_Position=projectionMatrix*v;}',
      fragmentShader: `uniform sampler2D tN,tF;uniform float uT,uDim;uniform vec3 uA,uB,uFog;uniform vec2 uFogR,uCen;uniform vec4 uS;varying vec3 vW;varying float vZ;
void main(){vec2 p=vW.xz-uCen;vec2 f=texture2D(tF,p/uS.x+.5).rg*2.-1.;float a=fract(uT*.22),b=fract(a+.5),k=abs(a-.5)*2.;vec2 q=p*uS.y;
vec2 n=mix(texture2D(tN,q-f*a*.55).rg,texture2D(tN,q-f*b*.55+.37).rg,k);float h=n.x*.6+n.y*.4;
vec3 c=mix(uA,uB,smoothstep(.32,.62,h));float g=smoothstep(.055,.0,abs(h-.56))*.38;c+=g*(1.-uA)*.5;
if(uS.z>0.){float e=max(abs(p.x),abs(p.y))-uS.z;float s=smoothstep(1.6,0.,e+n.y*1.4-.9);c=mix(c,vec3(1.),s*.55*step(.0,e+.6));}
c*=uDim;c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,vZ));gl_FragColor=vec4(c,uS.w);}` });
    const css = (dst, v) => { dst.set(v); if (THREE.ColorManagement.enabled) dst.convertLinearToSRGB(); };
    css(mat.uniforms.uA.value, o.deep);
    css(mat.uniforms.uB.value, o.light);
    return mat;
  }

  function heightMap(n, seed, oct) {
    const out = new Float32Array(n * n);
    let s = seed;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    let amp = 1, f = 4, sum = 0;
    for (let o = 0; o < oct; o++, f *= 2, amp *= 0.45) {
      const l = Float32Array.from({ length: f * f }, rnd);
      sum += amp;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = (x / n) * f, v = (y / n) * f, i = u | 0, j = v | 0;
        let a = u - i, b = v - j;
        a = a * a * (3 - 2 * a);
        b = b * b * (3 - 2 * b);
        const i1 = (i + 1) % f, j1 = (j + 1) % f;
        out[y * n + x] += amp * ((l[j * f + i] * (1 - a) + l[j * f + i1] * a) * (1 - b) + (l[j1 * f + i] * (1 - a) + l[j1 * f + i1] * a) * b);
      }
    }
    for (let i = 0; i < out.length; i++) out[i] /= sum;
    return (u, v) => {
      const x = (((u % 1) + 1) % 1) * n, y = (((v % 1) + 1) % 1) * n, i = x | 0, j = y | 0, a = x - i, b = y - j, i0 = i % n, j0 = j % n, i1 = (i + 1) % n, j1 = (j + 1) % n;
      return (out[j0 * n + i0] * (1 - a) + out[j0 * n + i1] * a) * (1 - b) + (out[j1 * n + i0] * (1 - a) + out[j1 * n + i1] * a) * b;
    };
  }
  function terrain(w, d, sx, sz, height) {
    const geo = new THREE.PlaneGeometry(w, d, sx, sz);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    geo.computeVertexNormals();
    return geo;
  }

  function ssao(renderer, scene, radius, power) {
    const rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    const rtA = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    const flat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const u = { tD: { value: rt.depthTexture }, uPx: { value: new THREE.Vector2() }, uInv: { value: null }, uPrj: { value: null }, uR: { value: radius }, uP: { value: power } };
    const aoMat = pass(`uniform sampler2D tD;uniform vec2 uPx;uniform mat4 uInv,uPrj;uniform float uR,uP;varying vec2 vU;
vec3 vp(vec2 u){vec4 p=uInv*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return p.xyz/p.w;}
void main(){float z=texture2D(tD,vU).r;if(z>=.9999){gl_FragColor=vec4(1.);return;}
vec3 p=vp(vU),r1=vp(vU+vec2(uPx.x,0.))-p,l1=p-vp(vU-vec2(uPx.x,0.)),t1=vp(vU+vec2(0.,uPx.y))-p,b1=p-vp(vU-vec2(0.,uPx.y));
vec3 n=normalize(cross(abs(r1.z)<abs(l1.z)?r1:l1,abs(t1.z)<abs(b1.z)?t1:b1));
vec4 e=uPrj*vec4(p+vec3(uR,0.,0.),1.);float s=abs(e.x/e.w*.5+.5-vU.x);float asp=uPx.y/uPx.x;
float o=0.,a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
for(int i=0;i<10;i++){float k=(float(i)+.5)/10.;float g=a+float(i)*2.399;vec3 q=vp(vU+vec2(cos(g),sin(g)*asp)*s*k)-p;float d=length(q);o+=max(0.,dot(n,q)/(d+.0001)-.12)*smoothstep(uR*1.6,uR*.4,d);}
gl_FragColor=vec4(vec3(clamp(1.-o*.1*uP,0.,1.)),1.);}`, u);
    const cu = { tA: { value: rtA.texture }, uPx: { value: new THREE.Vector2() } };
    const compMat = pass('uniform sampler2D tA;uniform vec2 uPx;varying vec2 vU;void main(){float a=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++)a+=texture2D(tA,vU+(vec2(float(x),float(y))-.5)*uPx).r;gl_FragColor=vec4(vec3(a*.0625),1.);}', cu, { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor });
    const off = [];
    const pick = (o) => {
      const m = o.material;
      if (m && o.visible && (o.isSprite || o.isPoints || m.isShaderMaterial || (m.transparent && (m.opacity < 1 || !m.depthWrite)))) {
        off.push(o);
        o.visible = false;
      }
    };
    return {
      active: () => level() === 0 && (!IS_TOUCH || DPQuality.mode === 'max' || DPQuality.mode === 'high'),
      draw(camera) {
        if (!this.active()) return;
        const c = renderer.domElement, w = Math.max(2, c.width >> 1), h = Math.max(2, c.height >> 1);
        if (rt.width !== w || rt.height !== h) {
          rt.setSize(w, h);
          rtA.setSize(w, h);
          u.uPx.value.set(1 / w, 1 / h);
          cu.uPx.value.set(1 / w, 1 / h);
        }
        off.length = 0;
        scene.traverseVisible(pick);
        const bg = scene.background, sh = renderer.shadowMap.autoUpdate;
        scene.background = null;
        renderer.shadowMap.autoUpdate = false;
        scene.overrideMaterial = flat;
        renderer.setRenderTarget(rt);
        renderer.clear();
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        scene.overrideMaterial = null;
        renderer.shadowMap.autoUpdate = sh;
        scene.background = bg;
        for (let i = 0; i < off.length; i++) off[i].visible = true;
        u.uInv.value = camera.projectionMatrixInverse;
        u.uPrj.value = camera.projectionMatrix;
        blit(renderer, aoMat, rtA);
        blit(renderer, compMat, null);
      }
    };
  }

  return {
    level, sky, flare, ribbon, radial, triplanar, water, heightMap, terrain, ssao, noiseTex, NOISE, pass, blit,
    get on() { return on; },
    set on(v) { on = v; localStorage.setItem('dp-gfx', v ? '1' : '0'); }
  };
})();
