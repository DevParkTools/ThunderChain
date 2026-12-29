'use strict';
window.__tc={oneTap,XS,openChest,claimDaily,G,ENEMIES,opts,ST,profile:()=>PRO,startRun,useSkill,pick,recalc,densest,strike,defs:DEFS,state:()=>({mode:G.mode,screen:current,run:G.run,stage:G.stage,toSpawn:G.toSpawn,wave:G.wave,score:G.score,hp:G.hp,alive,best:G.best,gauge:G.gauge,fever:G.fever,charge:G.charge,capture,auto:G.auto,reel:G.reel,quality,aim:[aim.x,aim.z],W,H,cw:canvas.width,ch:canvas.height}),
manual:v=>{manual=v;},step:(sec,dt=1/30)=>{for(let t=0;t<sec;t+=dt)frame(dt);},render:()=>draw(),
project:(x,y,z)=>{V.set(x,y,z).project(camera);const r=canvas.getBoundingClientRect();return[r.left+(V.x+1)/2*r.width,r.top+(1-V.y)/2*r.height];}};
recalc(); setStage(0); G.toSpawn=0; G.plain=true; swarm(70,6,15); G.plain=false; layout(); syncOpts(); requestAnimationFrame(loop);
