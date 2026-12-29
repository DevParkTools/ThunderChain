'use strict';
const MAXL=40,pillarGeo=new THREE.CylinderGeometry(.22,.85,1,10,1,true).translate(0,.5,0),pillars=instanced(pillarGeo,new THREE.MeshBasicMaterial({blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide}),MAXL),LD=[]; for(let i=0;i<MAXL;i++)LD.push({t:0,d:1,x:0,z:0,s:1,h:8,c:new THREE.Color()}); let lHead=0;
function pillar(x,z,s,h,col,d=.35){const l=LD[lHead];lHead=(lHead+1)%MAXL;l.x=x;l.z=z;l.s=s;l.h=h;l.t=l.d=d;l.c.copy(col);}
function updPillars(dt){for(let i=0;i<MAXL;i++){const l=LD[i];if(l.t>0)l.t-=dt;const k=l.t>0?l.t/l.d:0,s=k?l.s*(.35+k*.65):0;place(pillars,i,l.x,0,l.z,s,k?l.h*(1.15-k*.15):0,s);pillars.setColorAt(i,tmpC.copy(l.c).multiplyScalar(k*.38));}pillars.instanceMatrix.needsUpdate=true;pillars.instanceColor.needsUpdate=true;}
let wvHead=0;
function shockwave(x,z,str){if(!opts.shake)return;const w=comp.uniforms.uWave.value[wvHead];wvHead=(wvHead+1)%4;screenOf(x,.5,z);w.set(XS.sx/W,1-XS.sy/H,.02,str);Look.burst(x,z,str);}
function updWaves(dt){comp.uniforms.uAsp.value=W/H;for(const w of comp.uniforms.uWave.value)if(w.w>0){w.z+=dt*1.15;w.w=Math.max(0,w.w-dt*1.5);}}
const MAXF=340,wPos=new Float32Array(MAXF*3),wGeo=new THREE.BufferGeometry(); for(let i=0;i<MAXF;i++){wPos[i*3]=rnd(-26,26);wPos[i*3+1]=rnd(0,16);wPos[i*3+2]=rnd(-26,26);} wGeo.setAttribute('position',new THREE.BufferAttribute(wPos,3).setUsage(THREE.DynamicDrawUsage));
const weather=new THREE.Points(wGeo,new THREE.PointsMaterial({size:3,sizeAttenuation:false,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false})); weather.frustumCulled=false; scene.add(weather);
const WX=[[.6,.3],[-1.6,1],[2.4,.4],[.7,.2],[-.4,6],[-9,.2],[1.4,.5],[-1.1,2.2],[1.8,.3],[-7,5]];
function updWeather(dt){const w=WX[G.stage];for(let i=0;i<MAXF;i++){const o=i*3;wPos[o+1]+=w[0]*dt*(.5+hash(i));wPos[o]+=(w[1]*(.5+hash(i+1))+Math.sin(simT+i)*.3)*dt;if(wPos[o+1]<0)wPos[o+1]+=16;if(wPos[o+1]>16)wPos[o+1]-=16;if(wPos[o]>26)wPos[o]-=52;}wGeo.attributes.position.needsUpdate=true;weather.material.color.copy(theme);wGeo.setDrawRange(0,Math.round(MAXF*pLimit));}
