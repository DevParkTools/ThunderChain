'use strict';
const Look=(()=>{
const dir=new THREE.Vector3(0,0,-1),at=new THREE.Vector3(),flare=GFX.flare(scene,dir,0x9fc4ff,0);
const hm=GFX.heightMap(32,913,3);
const quiltMat=GFX.triplanar(new THREE.MeshBasicMaterial({vertexColors:true}),.12,.55);
const quilt=new THREE.Mesh(GFX.terrain(150,60,50,20,(x,z)=>hm(x/75,z/60)*9*THREE.MathUtils.smoothstep(26-z,0,22)-.4),quiltMat);
{const n=quilt.geometry.attributes.normal,cl=new Float32Array(n.count*3),lo=new THREE.Color(0x2a1c3c),hi=new THREE.Color(0x6a4f7e),tc=new THREE.Color();
for(let i=0;i<n.count;i++){tc.copy(lo).lerp(hi,THREE.MathUtils.clamp(n.getX(i)*-.5+n.getY(i)*.45+n.getZ(i)*.5,0,1)).toArray(cl,i*3);}
quilt.geometry.setAttribute('color',new THREE.BufferAttribute(cl,3));}
quilt.position.set(0,0,-58);
scene.add(quilt);
let k=0,f=0;
return{
burst(x,z,s){
k=Math.max(k,Math.min(1,s*1.1));
f=Math.max(f,Math.min(1,s));
at.set(x,1.2,z);
comp.uniforms.uRc.value.set(XS.sx/W,1-XS.sy/H);
},
step(dt){
k*=Math.exp(-dt*5);
f*=Math.exp(-dt*6);
const lv=GFX.level();
comp.uniforms.uRad.value=lv<2&&opts.shake?k:0;
flare.mesh.visible=lv<2&&opts.flash&&f>.04;
if(flare.mesh.visible){dir.copy(at).sub(camera.position).normalize();flare.mat.uniforms.uPow.value=f*.7;}
}
};
})();
