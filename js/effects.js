'use strict';
const MAXP=3200;
const parts=instanced(new THREE.OctahedronGeometry(.16,0),addMat(),MAXP);
const PD=new Float32Array(MAXP*9); let pHead=0,pLimit=1;
function spark(x,y,z,n,col,spd,size,up){n=Math.ceil(n*pLimit);for(let i=0;i<n;i++){const k=pHead,o=k*9;pHead=(pHead+1)%MAXP;const a=Math.random()*TAU,s=rnd(.25,1)*spd;PD[o]=x;PD[o+1]=y;PD[o+2]=z;PD[o+3]=Math.cos(a)*s;PD[o+4]=rnd(.1,1)*up;PD[o+5]=Math.sin(a)*s;PD[o+6]=PD[o+7]=rnd(.35,.85);PD[o+8]=size*rnd(.6,1.4);parts.setColorAt(k,col);}parts.instanceColor.needsUpdate=true;}
function updParts(dt){for(let k=0;k<MAXP;k++){const o=k*9;if(PD[o+6]<=0)continue;PD[o+6]-=dt;PD[o+4]-=18*dt;PD[o]+=PD[o+3]*dt;PD[o+1]+=PD[o+4]*dt;PD[o+2]+=PD[o+5]*dt;PD[o+3]*=1-1.8*dt;PD[o+5]*=1-1.8*dt;if(PD[o+1]<.1){PD[o+1]=.1;PD[o+4]*=-.45;}const l=PD[o+6]>0?PD[o+8]*Math.min(1,PD[o+6]/PD[o+7]*1.6):0,v=Math.hypot(PD[o+3],PD[o+4],PD[o+5]);place(parts,k,PD[o],PD[o+1],PD[o+2],l*.6,l*(1+v*.12),l*.6,0,Math.atan2(Math.hypot(PD[o+3],PD[o+5]),PD[o+4]),0);if(v>.1){E.set(Math.atan2(Math.hypot(PD[o+3],PD[o+5]),PD[o+4]),Math.atan2(PD[o+3],PD[o+5]),0,'YXZ');Q.setFromEuler(E);M.compose(P,Q,S);parts.setMatrixAt(k,M);}}parts.instanceMatrix.needsUpdate=true;}

const MAXW=64,rings=instanced(new THREE.RingGeometry(.86,1,56).rotateX(-Math.PI/2),addMat(),MAXW),WD=[]; for(let i=0;i<MAXW;i++)WD.push({t:0,d:1,x:0,y:0,z:0,r:1,c:new THREE.Color()}); let wHead=0;
function ring(x,y,z,r,d,col){const w=WD[wHead];wHead=(wHead+1)%MAXW;w.x=x;w.y=y;w.z=z;w.r=r;w.d=d;w.t=d;w.c.copy(col);}
function updRings(dt){for(let i=0;i<MAXW;i++){const w=WD[i];if(w.t<=0)continue;w.t-=dt;const k=1-Math.max(0,w.t)/w.d,s=w.t>0?w.r*(1-Math.pow(1-k,3)):0;place(rings,i,w.x,w.y,w.z,s,1,s);rings.setColorAt(i,tmpC.copy(w.c).multiplyScalar((1-k)*(w.r>8?.3:.5)));}rings.instanceMatrix.needsUpdate=true;rings.instanceColor.needsUpdate=true;}

const MAXQ=5200;
const boltPos=new Float32Array(MAXQ*12),boltCol=new Float32Array(MAXQ*16),boltUv=new Float32Array(MAXQ*8),boltIdx=new Uint16Array(MAXQ*6);
for(let i=0;i<MAXQ;i++){const v=i*4;boltIdx.set([v,v+1,v+2,v+2,v+1,v+3],i*6);boltUv.set([-1,0,1,0,-1,1,1,1],i*8);}
const boltGeo=new THREE.BufferGeometry();
const attr=(a,n)=>new THREE.BufferAttribute(a,n).setUsage(THREE.DynamicDrawUsage);
boltGeo.setAttribute('position',attr(boltPos,3)); boltGeo.setAttribute('color',attr(boltCol,4)); boltGeo.setAttribute('side',new THREE.BufferAttribute(boltUv,2)); boltGeo.setIndex(new THREE.BufferAttribute(boltIdx,1));
const boltMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
vertexShader:`attribute vec4 color;attribute vec2 side;varying vec4 vC;varying float vS;void main(){vC=color;vS=side.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec4 vC;varying float vS;void main(){float d=abs(vS);float core=1.-smoothstep(.1,.34,d);float glow=pow(max(0.,1.-d),2.);vec3 c=mix(vC.rgb,vec3(1.),core*.85);gl_FragColor=vec4(c,vC.a*max(core,glow*.6));}`});
const boltMesh=new THREE.Mesh(boltGeo,boltMat); boltMesh.frustumCulled=false; scene.add(boltMesh);
const MAXB=320,BOLTS=[]; for(let i=0;i<MAXB;i++)BOLTS.push({t:0,d:1,ax:0,ay:0,az:0,bx:0,by:0,bz:0,w:1,seed:0,branch:0,c:new THREE.Color()}); let bHead=0,quads=0,simT=0;
function bolt(ax,ay,az,bx,by,bz,w,d,col,branch){const b=BOLTS[bHead];bHead=(bHead+1)%MAXB;b.ax=ax;b.ay=ay;b.az=az;b.bx=bx;b.by=by;b.bz=bz;b.w=w;b.d=d;b.t=d;b.branch=branch;b.seed=Math.random()*1000;b.c.copy(col);}
let fx=0,fy=0,fz=-1,wScale=1;
function quad(ax,ay,az,bx,by,bz,w,c,a){if(quads>=MAXQ)return;const dx=bx-ax,dy=by-ay,dz=bz-az;let sx=dy*fz-dz*fy,sy=dz*fx-dx*fz,sz=dx*fy-dy*fx;const l=w/(Math.hypot(sx,sy,sz)||1);sx*=l;sy*=l;sz*=l;const o=quads*12,p=boltPos;p[o]=ax-sx;p[o+1]=ay-sy;p[o+2]=az-sz;p[o+3]=ax+sx;p[o+4]=ay+sy;p[o+5]=az+sz;p[o+6]=bx-sx;p[o+7]=by-sy;p[o+8]=bz-sz;p[o+9]=bx+sx;p[o+10]=by+sy;p[o+11]=bz+sz;const q=quads*16;for(let i=0;i<16;i+=4){boltCol[q+i]=c.r;boltCol[q+i+1]=c.g;boltCol[q+i+2]=c.b;boltCol[q+i+3]=a;}quads++;}
function hash(n){const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);}
function updBolts(dt){quads=0;const e=camera.matrixWorld.elements;fx=-e[8];fy=-e[9];fz=-e[10];for(let i=0;i<MAXB;i++){const b=BOLTS[i];if(b.t<=0)continue;b.t-=dt;if(b.t<=0)continue;const k=b.t/b.d,a=Math.min(1,k*1.8),w=b.w*(.45+.55*k)*wScale,len=Math.hypot(b.bx-b.ax,b.by-b.ay,b.bz-b.az),n=clamp(Math.ceil(len*.8),3,14),amp=Math.min(1.1,len*.11),fl=Math.floor(simT*22)*13.7+b.seed;let px=b.ax,py=b.ay,pz=b.az;for(let j=1;j<=n;j++){const t=j/n,m=j===n?0:amp,x=b.ax+(b.bx-b.ax)*t+(hash(fl+j)-.5)*2*m,y=b.ay+(b.by-b.ay)*t+(hash(fl+j+40)-.5)*m,z=b.az+(b.bz-b.az)*t+(hash(fl+j+80)-.5)*2*m;quad(px,py,pz,x,y,z,w,b.c,a);if(b.branch&&j<n&&hash(fl+j*3.3)<.38){let qx=x,qy=y,qz=z;const ox=(hash(fl+j+7)-.5)*2,oz=(hash(fl+j+9)-.5)*2,L=1+hash(fl+j+11)*1.6*b.branch;for(let s=1;s<=3;s++){const nx=qx+ox*L/3+(hash(fl+j*s+17)-.5)*.7,ny=Math.max(.1,qy-hash(fl+s+j)*L*.45),nz=qz+oz*L/3+(hash(fl+j*s+23)-.5)*.7;quad(qx,qy,qz,nx,ny,nz,w*(.55-s*.11),b.c,a*.75);qx=nx;qy=ny;qz=nz;}}px=x;py=y;pz=z;}}
const g=boltGeo.attributes;boltGeo.setDrawRange(0,quads*6);if(quads){g.position.clearUpdateRanges();g.position.addUpdateRange(0,quads*12);g.color.clearUpdateRanges();g.color.addUpdateRange(0,quads*16);g.position.needsUpdate=g.color.needsUpdate=true;}}
