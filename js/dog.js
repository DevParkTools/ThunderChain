'use strict';
const crystal=new THREE.Group(); scene.add(crystal);
const gemMat=new THREE.ShaderMaterial({uniforms:{uTheme:{value:theme},uTime:groundMat.uniforms.uTime,uHurt:{value:0}},
vertexShader:`varying vec3 vP,vV;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform vec3 uTheme;uniform float uTime,uHurt;varying vec3 vP,vV;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));float f=pow(1.-abs(dot(n,normalize(vV))),1.5);float s=.5+.5*sin(vP.y*5.-uTime*5.);vec3 c=uTheme*(.35+f*1.1+s*.25)*.8+vec3(.12,.16,.2)+vec3(pow(max(dot(n,normalize(vec3(-.4,.8,.5))),0.),12.));gl_FragColor=vec4(mix(c,vec3(1.,.15,.3),uHurt),1.);}`});
const gem=new THREE.Mesh(mdl('c0'),gemMat); gem.scale.setScalar(.7); gem.position.set(.75,2.6,2.3); crystal.add(gem);
const propMat=modelMat(theme,.55,1),stageCol=new THREE.Color();
const base=instanced(mdl('ped'),propMat,1); crystal.add(base); place(base,0,0,0,0,1,1,1); base.setColorAt(0,stageCol.set(0x2a3478));
const dogMat=modelMat(new THREE.Color(1,1,1),1,0),dogCol=new THREE.Color();
function dogPart(hex,geos){const m=instanced(mdlMerge(geos.map(o=>mdlPart(o,1,0,0))),dogMat,1);crystal.add(m);place(m,0,0,0,0,1,1,1);m.setColorAt(0,dogCol.setHex(hex));return m;}
const dogSkin=dogPart(0xf0a24a,[ball(0,1.35,-.35,1.75,1.05,1.35,16,12),ball(-.1,1.75,1.15,1.05,.92,.95,16,12),new THREE.ConeGeometry(.36,.75,10).rotateZ(.35).translate(-.82,2.6,.95),new THREE.ConeGeometry(.36,.75,10).rotateZ(-.35).translate(.62,2.6,.95),ball(-1.25,.85,1.1,.42,.36,.7),ball(1.1,.85,1.15,.42,.36,.7)]);
dogPart(0xfff4e2,[ball(-.1,1.5,1.72,.6,.48,.55,12,9),ball(-1.25,.8,1.62,.38,.32,.34),ball(1.1,.8,1.68,.38,.32,.34),new THREE.TorusGeometry(.5,.27,8,14,4.6).rotateY(.6).translate(.5,2.1,-1.35)]);
dogPart(0x1a1226,[ball(-.1,1.78,2.2,.2,.15,.14),new THREE.TorusGeometry(.2,.055,5,9,Math.PI).rotateZ(Math.PI).rotateX(-.4).translate(-.6,2.1,1.92),new THREE.TorusGeometry(.2,.055,5,9,Math.PI).rotateZ(Math.PI).rotateX(-.4).translate(.4,2.1,1.92)]);
const orbit=new THREE.Mesh(new THREE.TorusGeometry(2,.06,6,48),addMat()); orbit.scale.setScalar(1.45); orbit.position.y=1.6; crystal.add(orbit);
const orbit2=orbit.clone(); crystal.add(orbit2);

const PYL=[]; for(let i=0;i<10;i++)PYL.push(mdl('p'+i));
const pylons=instanced(PYL[0],propMat,28),stones=instanced(mdl('stone'),propMat,44),pebbles=instanced(mdl('pebble'),propMat,90);
for(let i=0;i<28;i++){const a=i/28*TAU,r=19.8+(i%3)*2.3,k=1+hash(i)*.7;place(pylons,i,Math.cos(a)*r,0,Math.sin(a)*r,k,k*(.85+hash(i+40)*.4),k,hash(i+9)*TAU);}
for(let i=0;i<44;i++){const a=(i+.5)/44*TAU,k=1+(i%2)*.25;place(stones,i,Math.cos(a)*17.5,0,Math.sin(a)*17.5,k,k,k,Math.PI/2-a);}
for(let i=0;i<90;i++){const a=hash(i+100)*TAU,r=18.6+hash(i+200)*17,k=.6+hash(i+300)*1.3;place(pebbles,i,Math.cos(a)*r,0,Math.sin(a)*r,k,k,k,hash(i+400)*TAU);}
function paintWorld(c){stageCol.set(0x7a86c8).lerp(c,.35);for(let i=0;i<28;i++)pylons.setColorAt(i,stageCol);for(let i=0;i<90;i++)pebbles.setColorAt(i,stageCol);stageCol.set(0xe8e2d4).lerp(c,.12);for(let i=0;i<44;i++)stones.setColorAt(i,stageCol);stageCol.set(0x4a5fd0).lerp(c,.2);base.setColorAt(0,stageCol);pylons.instanceColor.needsUpdate=pebbles.instanceColor.needsUpdate=stones.instanceColor.needsUpdate=base.instanceColor.needsUpdate=true;}
paintWorld(theme);
const starPos=new Float32Array(500*3); for(let i=0;i<500;i++){const a=Math.random()*TAU,r=rnd(24,90);starPos.set([Math.cos(a)*r,rnd(-2,26),Math.sin(a)*r],i*3);}
const starGeo=new THREE.BufferGeometry(); starGeo.setAttribute('position',new THREE.BufferAttribute(starPos,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x9fc4ff,size:2,sizeAttenuation:false,transparent:true,opacity:.8})); scene.add(stars);
