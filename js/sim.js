'use strict';
let autoT=0,feverT=9,secT=0,meteorT=0;
function behave(e,i,dt,d){const tr=e.d.trait,all=tr==='all';e.t-=dt;
if(tr==='zig'){const k=Math.sin(e.phase*.5)*dt*3/d;e.x+=-e.z*k;e.z+=e.x*k;}
else if(tr==='orbit'){const k=dt*e.spd*1.6/d;const x=e.x;e.x+=-e.z*k;e.z+=x*k;}
if(e.t>0)return;e.t=e.d.boss?rnd(3,4.2):rnd(2.4,3.6);
const mode=all?['summon','blink','shield','dash','heal'][(Math.random()*5)|0]:tr;
if(mode==='dash'){e.boost=.7;ring(e.x,.2,e.z,e.size*1.6,.25,white);}
else if(mode==='blink'){const a=Math.atan2(e.z,e.x)+rnd(-1.1,1.1),rr=Math.max(e.d.boss?7:4,d-rnd(0,2));ring(e.x,.3,e.z,2,.3,e.d.col);e.x=Math.cos(a)*rr;e.z=Math.sin(a)*rr;ring(e.x,.3,e.z,2,.3,white);}
else if(mode==='shield'){if(e.d.boss){e.sh=Math.min(3,e.sh+2);ring(e.x,1,e.z,e.size*2,.4,white);}}
else if(mode==='phase'){e.hidden=!e.hidden;e.t=e.hidden?1.3:rnd(2,3.5);}
else if(mode==='summon'||mode==='summon2'||(mode==='split'&&e.d.boss)){if(alive<200&&G.stop<=0){const n=e.d.boss?(mode==='summon2'?10:6):2;for(let k=0;k<n;k++){const a=k/n*TAU,m=spawn(pool[k%2],e.x+Math.cos(a)*2.4,e.z+Math.sin(a)*2.4);if(m)m.vis=.3;}ring(e.x,.4,e.z,4,.4,e.d.col);}}
else if(mode==='heal'){for(const o of ENEMIES)if(o.on&&o.hp>0&&(o.x-e.x)**2+(o.z-e.z)**2<20)o.hp=Math.min(o.max,o.hp+(o.d.boss?o.max*.03:1));ring(e.x,.3,e.z,4.4,.5,tmpC.set(0x44ff88));}
else if(mode==='haste'){for(const o of ENEMIES)if(o.on&&!o.d.boss&&(o.x-e.x)**2+(o.z-e.z)**2<22)o.boost=1.4;ring(e.x,.3,e.z,4.6,.5,tmpC.set(0xffaa33));}}
function reach(e){const tr=e.d.trait;if(G.shield>0){G.shield--;ring(0,1.5,0,6,.5,white);sfxBoom(.3);toast('🛡 '+G.shield);}else{G.hp-=e.d.dmg;gemMat.uniforms.uHurt.value=1;shake(.7);sfxBoom(.35);if(tr==='frost')G.charge=0;}
spark(e.x,1,e.z,24,tmpC.set(0xff3566),10,1.2,10);ring(e.x,.3,e.z,4,.4,tmpC);
if(ST.thorns)for(const o of ENEMIES)if(o.on&&o!==e&&o.x*o.x+o.z*o.z<(4+ST.thorns*2)**2)hurt(o,ST.power+ST.thorns);
if(e.d.boss){const a=Math.atan2(e.z,e.x);e.x=Math.cos(a)*14;e.z=Math.sin(a)*14;}else{e.on=false;alive--;}}
const counts=new Int16Array(16);
function sim(dt,realDt){simT+=dt;groundMat.uniforms.uTime.value=simT;if(G.mode==='title'&&!G.reel)attract(dt);
if(G.reel){G.reel+=realDt;const t=G.reel;$('hook').classList.toggle('hidden',t>3);comboEl.classList.toggle('low',t<=3);
if(G.reelStep===0&&t>.12){G.reelStep=1;strike(5,5,120);zoom=1.2;flash(.5);shake(1);}
else if(G.reelStep===1&&t>2.6){G.reelStep=2;setStage(2);swarm(150);}
else if(G.reelStep===2&&t>3.4){G.reelStep=3;strike(-6,3,130);}
else if(G.reelStep===3&&t>5.6){G.reelStep=4;setStage(5);swarm(170);startFever();}
else if(G.reelStep===4&&t>11.6){G.reelStep=5;setStage(9);swarm(Math.max(0,150-alive));}
else if(G.reelStep===5&&t>12.3){G.reelStep=6;G.fever=0;nova();}
else if(G.reelStep===6&&t>14.6){G.reelStep=0;G.reel=1e-4;setStage(0);swarm(150,4,14.5);}}
const playing=G.mode==='play';
if(playing){
if(G.fever>0&&(!G.reel||G.reelStep===4)){G.fever-=dt;G.pending-=dt;if(G.pending<=0){G.pending=.3;const e=densest();if(e)strike(e.x,e.z,Math.max(110,chainMax()));}if(alive<90&&(G.auto||G.toSpawn>0)){const n=G.auto?60:Math.min(30,G.toSpawn);cluster(n,11,Math.random()*TAU,1.4);if(!G.auto)G.toSpawn-=n;}if(G.fever<=0){G.fever=0;nova();}}
if(G.auto&&!G.reel){autoT-=dt;feverT-=dt;if(alive<110){const a=Math.random()*TAU;cluster(14,13,a,.45);if(alive<50)swarm(90);}if(autoT<=0){autoT=.75;const e=densest();if(e)strike(e.x,e.z,60+((Math.random()*60)|0));}if(feverT<=0&&G.fever<=0){feverT=12;startFever();}}
if(!G.auto){
if(G.run==='timed'&&Versus.on){if(alive<40&&G.toSpawn<30)G.toSpawn+=40;}else if(G.run==='timed'){G.timeLeft-=dt;if(alive<40&&G.toSpawn<30)G.toSpawn+=40;const sec=Math.ceil(G.timeLeft);if(sec!==secT){secT=sec;toast('⏲ '+sec);}if(G.timeLeft<=0){gameOver(true);return;}}
if(G.fever<=0&&G.stop<=0){G.spawnT-=dt;if(G.toSpawn>0&&(G.spawnT<=0||alive<8)){const n=Math.min(G.toSpawn,6+((Math.random()*5)|0)+Math.min(9,G.wave)+(G.stage>>1));cluster(n,14.5,Math.random()*TAU,.32);G.toSpawn-=n;G.spawnT=Math.max(1,2.5-G.wave*.08-G.stage*.05);}}}
G.charge=Math.min(capMax(),G.charge+dt*1.1*Math.max(.3,1+ST.charge)*(G.event===7?3:1));
if(G.cd>0&&G.stop<=0)G.cd=Math.max(0,G.cd-dt);if(G.stop>0)G.stop-=dt;
if(G.event===0||G.event===3){meteorT-=dt;if(meteorT<=0){meteorT=G.event===0?.9:1.3;const e=densest();if(e)strike(e.x+rnd(-2,2),e.z+rnd(-2,2),G.event===0?5:chainMax(),true);}}
if(ST.turret||G.buff>0){G.turretT-=dt;if(G.buff>0)G.buff-=dt;if(G.turretT<=0){const skill=G.buff>0;G.turretT=skill?(G.buffKind===1?.2:.55):Math.max(.9,4-ST.turret*.8);const e=densest();if(e)strike(e.x,e.z,skill?chainMax():Math.ceil(chainMax()*.5),true);}}
if(G.zone>0){const was=Math.ceil(G.zone*2);G.zone-=dt;if(Math.ceil(G.zone*2)!==was){ring(G.zx,.3,G.zz,5,.4,theme);for(let k=0;k<4;k++)bolt(G.zx,.4,G.zz,G.zx+rnd(-4,4),.6,G.zz+rnd(-4,4),.4,.3,theme,1);for(const e of ENEMIES)if(e.on&&(e.x-G.zx)**2+(e.z-G.zz)**2<22)hurt(e,Math.max(1,ST.power*.7));}}
if(G.one){oneTick(dt);G.gauge=0;G.hp=hpMax();}
if(G.gauge>=1&&G.fever<=0&&!G.auto&&!G.one){if(!G.gaugeFull){$('ultBtn').classList.add('ready');banner('💥 준비!');}G.gaugeFull+=dt;if(G.gaugeFull>2.2)startFever();}
if(!G.auto&&!G.reel&&!G.one&&G.toSpawn<=0&&alive===0&&G.fever<=0){G.waveDone+=dt;if(G.waveDone>.7){G.waveDone=-99;waveClear();}}}
let ne=0,nh=0;counts.fill(0);
for(let i=0;i<MAXE;i++){const e=ENEMIES[i];if(!e.on)continue;
const def=e.d,d=Math.hypot(e.x,e.z)||1,frozen=e.slow<0||G.stop>0;if(!frozen)e.phase+=dt*(5+e.spd*3);if(e.vis<1)e.vis=Math.min(1,e.vis+dt*4);
if(e.slow>0)e.slow=Math.max(0,e.slow-dt);else if(e.slow<0)e.slow=Math.min(0,e.slow+dt);
if(e.burn>0){e.burn-=dt;e.hp-=ST.burn*dt*(def.boss?.5:1);if(Math.random()<dt*5)spark(e.x,e.size,e.z,1,tmpC.set(0xff7a22),3,.8,5);if(e.hp<=0&&e.shock<=0)e.shock=.1;}
if(e.boost>0)e.boost-=dt;
if(e.shock>0){e.shock-=dt;if(e.shock<=0&&e.hp<=0){kill(e);continue;}}
else if(e.hp<=0){kill(e);continue;}
else if((playing||G.mode==='title'||G.mode==='hub')&&!frozen){const idle=G.auto||!playing,stop=idle?4.5+(i%9):2.1+e.size*.4;if(playing&&!G.auto){if(def.trait!=='none')behave(e,i,dt,d);if(def.trait==='regen'&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+dt*.6);}
if(d>stop){const v=e.spd*dt*(G.fever>0?.35:1)*(e.slow>0?Math.max(.25,1-ST.chill):1)*(e.boost>0?(def.trait==='dash'||def.trait==='all'?3.2:1.6):1)/d;e.x-=e.x*v;e.z-=e.z*v;}else if(!idle&&!G.one){reach(e);if(!e.on)continue;}}
if(e.pop>0)e.pop-=dt;
const bob=Math.abs(Math.sin(e.phase)),sq=e.pop>0?Math.sin(e.pop/.3*Math.PI*2)*.45:(.5-bob)*.22,s=e.size*e.vis*1.5*(e.hidden?.55:1),sx=s*(1+sq),sy=s*(1-sq),y=.95*sy+bob*.4*e.size,shocked=e.shock>0,jit=shocked?.14:0,ex=e.x+rnd(-jit,jit),ez=e.z+rnd(-jit,jit),yaw=Math.atan2(-e.x,-e.z),sh=def.boss&&counts[6+def.id-40]<BOSSCAP?6+def.id-40:def.shape,mesh=BODIES[sh],bi=counts[sh]++;
place(mesh,bi,ex,y,ez,sx,sy,sx,yaw);place(eyes,ne,ex,y,ez,sx,sy*(Math.sin(e.phase*.21+i)>.985?.15:1),sx,yaw);place(pupils,ne,ex,y,ez,sx,sy,sx,yaw);place(shadows,ne,e.x,.03,e.z,s*1.05,1,s*1.05);
if(shocked){const lit=opts.flash?(Math.floor(simT*30+i)&1):1;mesh.setColorAt(bi,lit?tmpC.copy(theme).lerp(white,.65):theme);place(halos,nh,e.x,.12,e.z,s,1,s);halos.setColorAt(nh++,tmpC.copy(theme).multiplyScalar(.22));}
else{tmpC.copy(def.col);if(e.hidden)tmpC.multiplyScalar(.28);if(e.slow<0)tmpC.lerp(white,.55);if(def.boss&&e.pop>0)tmpC.lerp(white,.6);mesh.setColorAt(bi,tmpC);
if(def.boss){place(halos,nh,e.x,.1,e.z,s*.75,1,s*.75);halos.setColorAt(nh++,tmpC.set(0xff3566).multiplyScalar(.3));}else if(e.sh>0||def.trait==='conduct'||def.trait==='insul'){place(halos,nh,e.x,.1,e.z,s,1,s);halos.setColorAt(nh++,tmpC.set(e.sh>0?0x99ccff:def.trait==='insul'?0x553333:0x33ffee).multiplyScalar(.5));}}
eyes.setColorAt(ne,shocked?theme:def.dmg>1?tmpC.set(0xffd0dc):white);ne++;}
gemMat.uniforms.uHurt.value=Math.max(0,gemMat.uniforms.uHurt.value-dt*3);
if(playing&&!G.auto&&G.hp<=0){G.hp=0;gameOver(false);}
for(let k=0;k<NB;k++){const m=BODIES[k];m.count=counts[k];m.visible=counts[k]>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}
eyes.count=pupils.count=shadows.count=ne;halos.count=nh;for(const m of ACTORS){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}
updChains(dt);
for(const r of ripples)r.z+=dt*1.6;
updParts(dt);updRings(dt);
gem.rotation.y=simT*.9;const br=Math.sin(simT*1.7),g=(.72+br*.2)*(1+Math.max(0,comboT-1.1)*.8);gem.scale.setScalar(g);gem.position.set(.35+g*.55,2+g*.6,2.35);dogSkin.scale.y=1+br*.025;
orbit.rotation.set(Math.PI/2+Math.sin(simT)*.5,simT*1.3,0);orbit2.rotation.set(Math.PI/2-Math.cos(simT*.8)*.6,-simT,0);
orbit.material.color.copy(theme);
if(G.stage&&Math.random()<dt*7){const a=Math.random()*TAU,rr=rnd(5,19);spark(Math.cos(a)*rr,rnd(3,9),Math.sin(a)*rr,1,theme,1.2,.45,1);}
if(Math.random()<dt*(G.fever>0?14:G.stage===9?6:1.6)){const a=Math.random()*TAU,i=(Math.random()*28)|0,a2=i/28*TAU,r2=19.5+(i%3)*2.2,h=2.3+hash(i)*3.4;bolt(Math.cos(a2)*r2,h,Math.sin(a2)*r2,Math.cos(a2+rnd(-.3,.3))*r2+Math.cos(a),rnd(0,h+4),Math.sin(a2+rnd(-.3,.3))*r2+Math.sin(a),.22,.22,theme,.5);}}
