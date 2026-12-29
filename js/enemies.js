'use strict';
const ENEMIES=[]; for(let i=0;i<MAXE;i++)ENEMIES.push({on:false,uid:0,x:0,z:0,hp:1,max:1,d:DEFS[0],size:1,spd:1,phase:0,shock:0,pop:0,vis:0,sh:0,t:0,slow:0,burn:0,boost:0,hidden:false,mini:false});
let uid=1,alive=0,eHead=0,pool=DEFS.slice(0,4);
const hpScale=()=>(1+.35*(G.storm||0))*(1+(G.run==='rush'?G.stage*.1:G.stage*.16)+(G.run==='campaign'?G.wave*.02:0)+(G.run==='endless'?Math.max(0,G.wave-10)*.06:0));
function spawn(d,x,z){for(let k=0;k<MAXE;k++){const i=(eHead+k)%MAXE,e=ENEMIES[i];if(e.on)continue;eHead=i+1;const giant=G.event===5&&!d.boss;e.on=true;e.uid=uid++;e.x=x;e.z=z;e.d=d;e.mini=false;e.size=d.size*rnd(.92,1.08)*(giant?1.35:1);
e.hp=e.max=d.boss?Math.round(d.hp*(1.6+G.stage*.12)*(1+(G.run==='endless'?G.wave*.04:0))):G.plain?1:Math.max(1,Math.round((d.hp+(giant?1:0))*hpScale()));
e.spd=d.spd*(.8+Math.min(.7,G.wave*.035)+G.stage*.032)*rnd(.85,1.15)*(G.event===4?1.35:1);e.phase=Math.random()*TAU;e.shock=0;e.pop=0;e.vis=0;e.sh=d.trait==='shield'?(d.boss?3:1):0;e.t=rnd(1,3);e.slow=0;e.burn=0;e.boost=0;e.hidden=false;alive++;if(G.mode==='play'&&real())PRO.seen['e'+d.id]=1;onSpawn(e);return e;}return null;}
function pickDef(){if(G.plain){const t=Math.random();return DEFS[t<.08?2:t<.28?1:0];}const t=Math.random(),w=G.wave;const a=pool[0],b=pool[1],c=pool[2],d=pool[3];return t<(w>5?.12:0)?d:t<(w>3?.28:0)?c:t<(w>1?.55:.15)?b:a;}
function cluster(n,r,a,spread){for(let i=0;i<n;i++){const aa=a+rnd(-spread,spread),rr=r+rnd(-2,2);spawn(pickDef(),Math.cos(aa)*rr,Math.sin(aa)*rr);}}
function swarm(n,inner=4,outer=15){for(let i=0;i<n;i++){const k=(i+.5)/n,r=Math.sqrt(inner*inner+(outer*outer-inner*inner)*k),a=i*2.39996+rnd(-.1,.1);const e=spawn(G.plain?DEFS[i%17===9?2:i%7===3?1:0]:pool[i%19===9?2:i%7===3?1:0],Math.cos(a)*r,Math.sin(a)*r);if(e)e.vis=.6;}}
function clearAll(){for(const e of ENEMIES)e.on=false;alive=0;G.boss=null;for(const c of CHAINS)c.on=false;for(const b of BOLTS)b.t=0;for(const w of WD)w.t=1e-6;PD.fill(0);for(let i=0;i<MAXP;i++)parts.setMatrixAt(i,M.makeScale(0,0,0));updRings(1);for(const r of ripples)r.z=99;}
function setStage(i){G.stage=i;const t=STAGES[i];TIERS[0].setHex(t[0]);theme.copy(TIERS[0]);groundMat.uniforms.uBase1.value.fromArray(t[1]);groundMat.uniforms.uBase2.value.fromArray(t[2]);groundMat.uniforms.uPat.value=t[3];pylons.geometry=PYL[i%10];paintWorld(TIERS[0]);pool=DEFS.slice(i*4,i*4+4);}
