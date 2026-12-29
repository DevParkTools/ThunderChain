'use strict';
const newProfile=()=>({v:2,coins:0,cleared:0,perm:{},ach:{},seen:{},element:0,skill:0,stats:{kills:0,chain:0,waves:0,bosses:0,relics:0,coins:0,score:0,fevers:0,skills:0},run:null,top:0,best:0});
let PRO=newProfile();
const ST={};
const G={mode:'title',slot:-1,run:'campaign',stage:0,wave:1,score:0,hp:20,best:0,fever:0,gauge:0,gaugeFull:0,charge:3,pending:0,spawnT:0,toSpawn:0,kills:0,auto:false,reel:0,reelStep:0,waveDone:0,heat:0,checkpoint:null,relics:{},event:-1,evT:0,shield:0,cd:0,stop:0,zone:0,zx:0,zz:0,turretT:0,buff:0,timeLeft:0,boss:null,demoBuild:null,plain:false};
const BASE={chain:8,jump:0,charge:0,cap:0,hp:0,regen:3,shield:0,thorns:0,power:1,crit:.03,critMul:0,blast:0,blastR:0,burn:0,chill:0,freeze:0,pull:0,echo:0,turret:0,execute:0,boss:0,nova:0,feverGain:0,feverDur:0,cd:0,branch:0,pick:0,coin:0,score:0,luck:0};
function recalc(){Object.assign(ST,BASE);const add=(fx,n)=>{for(const k in fx)ST[k]+=fx[k]*n;};if(G.demoBuild){add(G.demoBuild,1);return;}
if(G.run!=='daily'){PERM.forEach(u=>{const lv=PRO.perm[u[2]]||0;if(lv)ST[u[2]]+=u[3]*lv;});}
add(ELEMENTS[G.run==='daily'?daySeed()%8:PRO.element][3],1);
for(const id in G.relics){const R0=RELICS[id];if(R0)add(R0.fx,G.relics[id]);}}
const chainMax=()=>Math.max(3,Math.round(ST.chain));
const jumpR=()=>4.2*(1+ST.jump);
const hpMax=()=>Math.max(8,Math.round(20+ST.hp));
const capMax=()=>Math.min(8,3+ST.cap);
const daySeed=()=>{const d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate();};
