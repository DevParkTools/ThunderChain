'use strict';
const ripples=[]; for(let i=0;i<8;i++)ripples.push(new THREE.Vector4(0,0,99,0));
const groundMat=new THREE.ShaderMaterial({uniforms:{uDark:{value:0},uPat:{value:0},uBase1:{value:new THREE.Vector3(.018,.024,.075)},uBase2:{value:new THREE.Vector3(.045,.03,.12)},uTime:{value:0},uTheme:{value:theme},uRip:{value:ripples},uAim:{value:new THREE.Vector3()},uFever:{value:0}},
vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float uTime,uFever,uDark,uPat;uniform vec3 uTheme,uAim,uBase1,uBase2;uniform vec4 uRip[8];varying vec3 vP;
float line(float v,float w){return 1.-smoothstep(0.,w,abs(v));}
void main(){vec2 p=vP.xz;float r=length(p),a=atan(p.y,p.x);
vec3 col=mix(uBase1,uBase2,smoothstep(0.,18.,r));float pk=floor(p.x*.42);vec3 wood=(vec3(.10,.07,.13)+uBase2*.5)*(.8+.35*fract(sin(pk*91.7)*43.7))*(1.-.5*step(.955,fract(p.x*.42)))*(1.-.4*step(.985,fract(p.y*.07+fract(sin(pk*17.3)*9.1))));vec3 rug=mix(vec3(.085,.10,.27),vec3(.13,.12,.34),step(.5,fract(r*.1923)))+uTheme*.035;rug+=vec3(.10,.09,.05)*step(abs(r-14.4),.35);col+=mix(rug,wood,smoothstep(15.4,15.6,r))*1.05;vec2 wq=vec2(p.x+p.y*.35+15.,p.y+9.);col+=vec3(.05,.065,.12)*step(abs(abs(wq.x)-2.6),2.3)*step(abs(abs(wq.y)-3.3),3.);
vec2 g=abs(fract(p*.5)-.5);col+=uTheme*(1.-smoothstep(0.,.045,.5-max(g.x,g.y)))*.0*(1.-smoothstep(12.,34.,r));
float m=0.;vec2 q;
if(uPat<.5)m=0.;
else if(uPat<1.5){q=abs(fract(vec2(p.x+p.y*.577,p.y*1.155)*.28)-.5);m=line(min(q.x,q.y),.035);}
else if(uPat<2.5){m=line(sin(p.x*.8+sin(p.y*.6)*2.)+sin(p.y*.9+sin(p.x*.5)*2.),.14)*(.7+.3*sin(uTime*2.));}
else if(uPat<3.5){q=fract(p*.3+vec2(sin(floor(p.y*.3)*7.),0.))-.5;m=line(length(q)-.22-.08*sin(uTime+floor(p.x*.3)*3.),.05);}
else if(uPat<4.5){m=pow(.5+.5*sin(p.y*1.6+sin(p.x*.35)*3.),10.);}
else if(uPat<5.5){q=abs(fract(p*.22)-.5);m=line(max(q.x,q.y)-.34,.03)+step(.93,fract(sin(dot(floor(p*.22),vec2(12.9,78.2)))*437.+uTime*.3))*.6;}
else if(uPat<6.5){m=pow(.5+.5*sin(p.x*1.1+sin(p.y*.7+uTime)*2.),6.)*pow(.5+.5*sin(p.y*1.3+sin(p.x*.6-uTime)*2.),3.)*1.6;}
else if(uPat<7.5){q=fract(p*.24)-.5;float b=atan(q.y,q.x);m=line(length(q)-.2-.1*cos(b*5.+uTime*.5),.04);}
else if(uPat<8.5){q=p*.4;q.x+=mod(floor(q.y),2.)*.5;q=abs(fract(q)-.5);m=step(.45,max(q.x,q.y));}
else m=pow(.5+.5*sin(a*5.+r*.8-uTime*3.),8.)*smoothstep(3.,9.,r);
col+=uTheme*m*.04*(1.-smoothstep(14.,32.,r));
col+=uTheme*line(r-15.5,.12)*.35;
col+=uTheme*line(r-15.95,.22)*0.;
col+=uTheme*line(r-3.+sin(a*6.+uTime)*.12,.08)*.6;
col+=uTheme*pow(max(0.,sin(r*.9-uTime*(2.+uFever*5.))),18.)*(.05+uFever*.2)*(1.-smoothstep(10.,28.,r));
for(int i=0;i<8;i++){vec4 k=uRip[i];float t=k.z;if(t<1.){float d=length(p-k.xy);col+=uTheme*(line(d-t*k.w,.5)*(1.-t)*.9+exp(-d*d*.35)*(1.-t)*(1.-t)*.8);}}
float d=length(p-uAim.xz);col+=vec3(.7,.9,1.)*(line(d-1.1,.09)+line(d-.25,.1))*uAim.y;
gl_FragColor=vec4(col*(1.-uDark),1.);}`});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),groundMat); ground.rotation.x=-Math.PI/2; scene.add(ground);

const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),S=new THREE.Vector3();
function place(mesh,i,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0){E.set(rx,ry,rz,'YXZ');Q.setFromEuler(E);P.set(x,y,z);S.set(sx,sy,sz);M.compose(P,Q,S);mesh.setMatrixAt(i,M);}
function instanced(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;for(let i=0;i<n;i++){m.setMatrixAt(i,M.makeScale(0,0,0));m.setColorAt(i,white);}m.instanceColor.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;}
function merge(parts){let n=0;const gs=parts.map(g=>g.index?g.toNonIndexed():g);for(const g of gs)n+=g.attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;for(const g of gs){pos.set(g.attributes.position.array,o);nor.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length;}const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));return out;}

function modelMat(acc,accK,themeGlow){return new THREE.ShaderMaterial({uniforms:{uTheme:{value:theme},uAcc:{value:acc},uK:{value:accK},uTG:{value:themeGlow}},
vertexShader:`attribute vec3 aM;varying vec3 vN,vV,vC,vM;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vV=cameraPosition-w.xyz;vC=instanceColor;vM=aM;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform vec3 uTheme,uAcc;uniform float uK,uTG;varying vec3 vN,vV,vC,vM;void main(){vec3 n=normalize(vN),v=normalize(vV),L=normalize(vec3(-.45,.8,.4));float ao=pow(vM.x,1.3);vec3 base=mix(vC,mix(vC,uAcc,uK),vM.y);vec3 hemi=mix(vec3(.3,.2,.46),vec3(.86,.92,1.),n.y*.5+.5);float k=smoothstep(-.15,.95,dot(n,L));vec3 c=base*(hemi*.62+vec3(1.,.93,.86)*k*.72)*mix(.28,1.,ao);c+=pow(max(dot(reflect(-L,n),v),0.),22.)*.42*ao;c+=mix(uTheme,vec3(.8,.5,1.),.35)*pow(1.-max(dot(n,v),0.),2.4)*mix(.35,1.,ao)*.95;vec3 g=mix(vC*1.3+.42,uTheme*1.35+.2,uTG);c=mix(c,g,vM.z);gl_FragColor=vec4(c,1.);}`});}
const bodyMat=modelMat(new THREE.Color(1,.94,.84),.8,0);
const MAXE=420,BOSSCAP=24,NB=16;
const BODIES=[]; for(let i=0;i<6;i++)BODIES.push(instanced(mdl('e'+i),bodyMat,MAXE)); for(let i=0;i<10;i++)BODIES.push(instanced(mdl('b'+i),bodyMat,BOSSCAP));
const eyes=instanced(merge([new THREE.SphereGeometry(.13,8,6).translate(-.21,.14,.56),new THREE.SphereGeometry(.13,8,6).translate(.21,.14,.56),new THREE.SphereGeometry(.026,6,4).translate(-.165,.175,.74),new THREE.SphereGeometry(.026,6,4).translate(.235,.175,.74)]),new THREE.MeshBasicMaterial(),MAXE);
const pupils=instanced(merge([new THREE.SphereGeometry(.062,6,5).translate(-.2,.13,.68),new THREE.SphereGeometry(.062,6,5).translate(.2,.13,.68)]),new THREE.MeshBasicMaterial({color:0x14082a}),MAXE);
const addMat=()=>new THREE.MeshBasicMaterial({blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
const shadows=instanced(new THREE.CircleGeometry(.8,14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.38,depthWrite:false}),MAXE);
const halos=instanced(new THREE.RingGeometry(.55,1.15,20).rotateX(-Math.PI/2),addMat(),MAXE);
