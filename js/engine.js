'use strict';
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem('tc_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('tc_'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('tc_'+k)}catch(e){}}};
const opts=Object.assign({sound:true,bloom:true,shake:!matchMedia('(prefers-reduced-motion: reduce)').matches,flash:!matchMedia('(prefers-reduced-motion: reduce)').matches,music:true,vibe:true,num:true},store.get('opts',{}));
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const TAU=Math.PI*2;

const stage=$('stage'),canvas=$('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
renderer.autoClear=true;
const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(45,1,1,400);
const R=15;
const theme=new THREE.Color(0x3fd8ff),themeTo=new THREE.Color(0x3fd8ff),white=new THREE.Color(0xffffff),tmpC=new THREE.Color();
const TIERS=[new THREE.Color(0x3fd8ff),new THREE.Color(0x6f7bff),new THREE.Color(0xe455ff),new THREE.Color(0xffc22e),new THREE.Color(0xff4f9a)];
const tierOf=n=>n>=100?4:n>=50?3:n>=25?2:n>=10?1:0;
