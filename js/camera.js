'use strict';
const ACTORS=[eyes,pupils,shadows,halos];

const camBase=new THREE.Vector3(),camLook=new THREE.Vector3(),V=new THREE.Vector3();
let W=390,H=844,baseFov=45,override=null,lastKick=0;
const fit={top:0,bot:0,left:0,right:0};
function fitCamera(){const land=W>H*1.05,square=Math.abs(W/H-1)<=.05;document.body.classList.toggle('land',land);
const hud=capture||G.mode==='title'||G.mode==='hub'?0:1,touch=!document.body.classList.contains('desk')&&hud;
fit.top=hud?Math.min(.18,88/H):capture===2?.08:.02;fit.bot=touch&&!land?Math.min(.24,150/H):capture===2?.08:.02;fit.left=fit.right=touch&&land?Math.min(.18,136/W):.015;
const pitch=(land?52:square?62:68)*Math.PI/180;baseFov=land?42:48;camera.fov=baseFov;camera.aspect=W/H;camera.clearViewOffset();
const rad=land?R-.3:R-1.3;let lo=10,hi=220;
for(let it=0;it<26;it++){const d=(lo+hi)/2;camera.position.set(0,Math.sin(pitch)*d,Math.cos(pitch)*d);camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();let minX=9,maxX=-9,minY=9,maxY=-9;for(let i=0;i<36;i++){const a=i/36*TAU;for(let y=0;y<2;y++){V.set(Math.cos(a)*rad*(y?.25:1),y*4.6,Math.sin(a)*rad*(y?.25:1)).project(camera);minX=Math.min(minX,V.x);maxX=Math.max(maxX,V.x);minY=Math.min(minY,V.y);maxY=Math.max(maxY,V.y);}}
if(maxX-minX<=2*(1-fit.left-fit.right)&&maxY-minY<=2*(1-fit.top-fit.bot))hi=d;else lo=d;camLook.set((minX+maxX)/2,(minY+maxY)/2,0);}
camBase.set(0,Math.sin(pitch)*hi,Math.cos(pitch)*hi);camera.position.copy(camBase);camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
let minY=9,maxY=-9;for(let i=0;i<36;i++){const a=i/36*TAU;V.set(Math.cos(a)*rad,0,Math.sin(a)*rad).project(camera);minY=Math.min(minY,V.y);maxY=Math.max(maxY,V.y);V.set(Math.cos(a)*rad*.25,4.6,Math.sin(a)*rad*.25).project(camera);minY=Math.min(minY,V.y);maxY=Math.max(maxY,V.y);}
const want=fit.bot-fit.top,have=(minY+maxY)/2;camera.setViewOffset(W,H,0,(want-have)*H/2,W,H);camera.far=hi+200;camera.updateProjectionMatrix();}
function updCamera(real){if(override){override();return;}shakeA=Math.max(0,shakeA-real*3.2);zoom=Math.max(0,zoom-real*1.5);const k=opts.shake?shakeA*shakeA*.55:0,sw=G.mode==='title'?Math.sin(performance.now()*.00012)*.35:0;
camera.position.set(camBase.x*Math.cos(sw)+camBase.z*Math.sin(sw)+rnd(-k,k),camBase.y+rnd(-k,k),camBase.z*Math.cos(sw)+rnd(-k,k));camLook.set(0,0,0);camera.lookAt(camLook);camera.fov=baseFov*(1-Math.min(1.6,zoom)*.075-(G.fever>0?.035:0));camera.updateProjectionMatrix();}

let quality=0,pr=1,frameAvg=16.7,qTimer=0,warm=3000;
const QPR=[2,1.5,1.15,.85],QPL=[1,.7,.45,.28];
function applySize(){if(capture){pr=1;const h=capture===1?1080:1920;renderer.setPixelRatio(1);renderer.setSize(1080,h,false);}else{pr=Math.min(window.devicePixelRatio||1,QPR[quality]);if(quality>0)pr=Math.min(pr,Math.max(.75,(window.devicePixelRatio||1)*[1,.85,.7,.6][quality]));renderer.setPixelRatio(pr);renderer.setSize(W,H,false);}pLimit=QPL[quality];sizeTargets(renderer.domElement.width,renderer.domElement.height);}
function layout(){const vw=window.innerWidth,vh=window.innerHeight;if(capture){const r=capture===1?1:9/16;let w=vw,h=w/r;if(h>vh){h=vh;w=h*r;}W=Math.round(w);H=Math.round(h);}else{W=vw;H=vh;}
stage.style.width=W+'px';stage.style.height=H+'px';stage.style.left=((vw-W)>>1)+'px';stage.style.top=((vh-H)>>1)+'px';stage.style.setProperty('--sw',W+'px');applySize();fitCamera();moveAim(0,0);fitUI();}
