'use strict';
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new THREE.Scene(),fsQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); fsScene.add(fsQuad);
const VS=`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const pass=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:fs,depthTest:false,depthWrite:false});
const bright=pass(`uniform sampler2D tS,tPrev;uniform float uDecay;varying vec2 vU;void main(){vec3 c=texture2D(tS,vU).rgb;float l=max(c.r,max(c.g,c.b));vec3 b=min(c,vec3(1.2))*smoothstep(.5,1.1,l);gl_FragColor=vec4(max(b,texture2D(tPrev,vU).rgb*uDecay-.004),1.);}`,{tS:{value:null},tPrev:{value:null},uDecay:{value:.8}});
const blur=pass(`uniform sampler2D tS;uniform vec2 uD;varying vec2 vU;void main(){vec3 c=texture2D(tS,vU).rgb*.227;c+=(texture2D(tS,vU+uD*1.385).rgb+texture2D(tS,vU-uD*1.385).rgb)*.316;c+=(texture2D(tS,vU+uD*3.23).rgb+texture2D(tS,vU-uD*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}`,{tS:{value:null},uD:{value:new THREE.Vector2()}});
const comp=pass(`uniform sampler2D tS,tT,tA,tB;uniform float uBloom,uFlash,uAb,uHeat,uAsp,uRad;uniform vec2 uRc;uniform vec3 uTheme;uniform vec4 uWave[4];varying vec2 vU;
void main(){vec2 u=vU;float edge=0.;for(int i=0;i<4;i++){vec4 w=uWave[i];if(w.w>0.){vec2 p=(vU-w.xy)*vec2(uAsp,1.);float l=length(p),q=l-w.z,g=exp(-q*q*260.)*w.w;u-=p/max(l,.001)*g*.04/vec2(uAsp,1.);edge+=g;}}vec2 d=vU-.5;vec2 o=d*uAb;vec3 c=vec3(texture2D(tS,u+o).r,texture2D(tS,u).g,texture2D(tS,u-o).b);if(uRad>.03){vec2 rd=vU-uRc;vec2 s=rd*uRad*smoothstep(.06,.5,length(rd))*.024;for(int i=1;i<8;i++)c+=texture2D(tS,u-s*float(i)).rgb;c*=.125;}c+=uTheme*edge*.12;
c+=(texture2D(tA,vU).rgb*.42+texture2D(tB,vU).rgb*.55)*uBloom+texture2D(tT,vU).rgb*.08;
float v=dot(d,d);c+=uTheme*v*uHeat*.55;c*=1.-v*.55*(1.-uHeat*.5);c+=mix(uTheme,vec3(1.),.7)*uFlash;
float m=max(c.r,max(c.g,c.b));if(m>.75)c*=(.75+.3*(1.-exp(-(m-.75)*1.2)))/m;gl_FragColor=vec4(c,1.);}`,{tS:{value:null},tT:{value:null},tA:{value:null},tB:{value:null},uBloom:{value:1},uFlash:{value:0},uAb:{value:0},uHeat:{value:0},uRad:{value:0},uRc:{value:new THREE.Vector2(.5,.5)},uTheme:{value:theme},uAsp:{value:1},uWave:{value:[0,1,2,3].map(()=>new THREE.Vector4())}});
const rtOpt={type:hdr?THREE.HalfFloatType:THREE.UnsignedByteType,depthBuffer:false};
const rtScene=new THREE.WebGLRenderTarget(4,4,{type:rtOpt.type,samples:2}),rtT=[new THREE.WebGLRenderTarget(4,4,rtOpt),new THREE.WebGLRenderTarget(4,4,rtOpt)],rtA=[new THREE.WebGLRenderTarget(4,4,rtOpt),new THREE.WebGLRenderTarget(4,4,rtOpt)],rtB=[new THREE.WebGLRenderTarget(4,4,rtOpt),new THREE.WebGLRenderTarget(4,4,rtOpt)];
let ping=0,pw=4,ph=4;
function fs(mat,target){fsQuad.material=mat;renderer.setRenderTarget(target);renderer.render(fsScene,fsCam);}
function sizeTargets(w,h){pw=w;ph=h;rtScene.setSize(w,h);const qw=Math.max(2,w>>2),qh=Math.max(2,h>>2);rtT[0].setSize(qw,qh);rtT[1].setSize(qw,qh);rtA[0].setSize(qw,qh);rtA[1].setSize(qw,qh);const ew=Math.max(2,w>>3),eh=Math.max(2,h>>3);rtB[0].setSize(ew,eh);rtB[1].setSize(ew,eh);clearTrail();}
function clearTrail(){for(const t of rtT){renderer.setRenderTarget(t);renderer.clear();}renderer.setRenderTarget(null);}
function blurInto(src,pair){const w=pair[0].width,h=pair[0].height;blur.uniforms.tS.value=src.texture;blur.uniforms.uD.value.set(1/w,0);fs(blur,pair[1]);blur.uniforms.tS.value=pair[1].texture;blur.uniforms.uD.value.set(0,1/h);fs(blur,pair[0]);}
function draw(){renderer.setRenderTarget(rtScene);renderer.render(scene,camera);const on=opts.bloom;if(on){const cur=rtT[ping],prev=rtT[1-ping];bright.uniforms.tS.value=rtScene.texture;bright.uniforms.tPrev.value=prev.texture;fs(bright,cur);blurInto(cur,rtA);blurInto(rtA[0],rtB);comp.uniforms.tT.value=cur.texture;ping=1-ping;}comp.uniforms.tS.value=rtScene.texture;comp.uniforms.tA.value=rtA[0].texture;comp.uniforms.tB.value=rtB[0].texture;comp.uniforms.uBloom.value=on?(1):0;if(!on){comp.uniforms.tT.value=rtA[0].texture;if(!bloomCleared)clearTargets();}fs(comp,null);}
let bloomCleared=false;
function clearTargets(){for(const t of[rtT[0],rtT[1],rtA[0],rtB[0]]){renderer.setRenderTarget(t);renderer.clear();}bloomCleared=true;}
