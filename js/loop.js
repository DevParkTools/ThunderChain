'use strict';
const cache={wave:-1,score:-1,hp:-1,gauge:-1,charge:-1,chain:-1,cd:-1,boss:-1,bn:''};
const bossBar=$('bossBar'),bossFill=$('bossFill'),bossName=$('bossName'),skillCd=$('skillCd'),skillBtn=$('skillBtn'),toastEl=$('toast');
const waveT=$('waveT'),scoreT=$('scoreT'),chainT=$('chainT'),hpBar=$('hpBar'),feverBar=$('feverBar'),chargeT=$('chargeT');
const CH=[]; for(let m=0;m<=8;m++){CH.push([]);for(let v=0;v<=m;v++)CH[m].push('●'.repeat(v)+'○'.repeat(m-v));}
function updHud(){if(cache.wave!==G.wave)waveT.textContent=cache.wave=G.wave;if(cache.score!==G.score){cache.score=G.score;scoreT.textContent=G.score.toLocaleString();}const cm=chainMax();if(cache.chain!==cm)chainT.textContent=cache.chain=cm;const hp=Math.round(clamp(G.hp/hpMax(),0,1)*200);if(cache.hp!==hp){cache.hp=hp;hpBar.style.transform='scaleX('+hp/200+')';}const g=Math.round((G.fever>0?G.fever/(5.5+ST.feverDur):G.gauge)*200);if(cache.gauge!==g){cache.gauge=g;feverBar.style.transform='scaleX('+g/200+')';}const cm2=capMax(),c=G.fever>0?cm2:G.charge|0;if(cache.charge!==cm2*10+c){cache.charge=cm2*10+c;chargeT.textContent=CH[cm2][c];}
const cd=Math.ceil(G.cd);if(cache.cd!==cd){cache.cd=cd;skillCd.textContent=cd||'';skillBtn.classList.toggle('cd',cd>0);}
const b=G.boss&&G.boss.on&&!capture&&G.mode==='play'?G.boss:null,bh=b?Math.max(0,Math.ceil(b.hp/b.max*200)):-1;if(cache.boss!==bh){cache.boss=bh;bossBar.classList.toggle('hidden',!b);if(b){bossName.textContent=b.d.name;bossFill.style.transform='scaleX('+bh/200+')';}}}

function padPoll(dt){const pads=navigator.getGamepads?navigator.getGamepads():null;if(!pads)return;const p=pads[0];if(!p)return;const x=p.axes[0]||0,y=p.axes[1]||0;if(Math.hypot(x,y)>.2){moveAim(x*18*dt,y*18*dt);aimShow=2;}const a=p.buttons[0]&&p.buttons[0].pressed,b=p.buttons[1]&&p.buttons[1].pressed;if(a&&!padA){if(G.mode==='over')retry();else zapAim();}if(b&&!padB)ult();const x2=p.buttons[2]&&p.buttons[2].pressed;if(x2&&!padX)useSkill();padX=x2;padA=a;padB=b;}
let padA=false,padB=false,padX=false;

function frame(elapsed){const dt0=Math.min(.05,elapsed);if(toastT>0){toastT-=dt0;if(toastT<=0)toastEl.style.opacity=0;}let ts=1;if(hitstop>0){hitstop-=dt0;ts=.06;}else if(slow>0){slow-=dt0;ts=.34;}
if(G.mode==='pause'||G.mode==='up'||G.mode==='shot'||G.mode==='over')ts=G.mode==='over'?.3:0;if(Versus.held)ts=0;
let kx=joyX,ky=joyY;if(keys.has('KeyA')||keys.has('ArrowLeft'))kx-=1;if(keys.has('KeyD')||keys.has('ArrowRight'))kx+=1;if(keys.has('KeyW')||keys.has('ArrowUp'))ky-=1;if(keys.has('KeyS')||keys.has('ArrowDown'))ky+=1;
if(kx||ky){moveAim(kx*17*dt0,ky*17*dt0);aimShow=2;}padPoll(dt0);
aimShow=Math.max(0,aimShow-dt0);groundMat.uniforms.uAim.value.set(aim.x,G.mode==='play'&&!capture&&!G.auto?Math.min(1,aimShow):0,aim.z);
sim(dt0*ts,ts?dt0:0);
if(ts){G.heat=Math.max(0,G.heat-dt0*45);}
themeTo.copy(TIERS[G.fever>0?3:tierOf(G.heat)]);
groundMat.uniforms.uDark.value+=((G.event===2&&G.mode==='play'?.72:0)-groundMat.uniforms.uDark.value)*Math.min(1,dt0*3);theme.lerp(themeTo,Math.min(1,dt0*7));
groundMat.uniforms.uFever.value=G.fever>0?1:0;
flashA=Math.max(0,flashA-dt0*2.6);comp.uniforms.uFlash.value=flashA*.55;comp.uniforms.uAb.value=shakeA*.006+(G.fever>0?.0025:0);comp.uniforms.uHeat.value=Math.min(1,G.heat/100+(G.fever>0?.55:0));
bright.uniforms.uDecay.value=Math.pow(slow>0?.88:.76,dt0*60);
updCamera(dt0);onFrame(dt0,dt0*ts);updBolts(dt0*(ts<.1?.15:ts<1?.55:ts||0));updOverlay(dt0);updHud();
if(capture&&capHide>0){capHide-=dt0;if(capHide<=0)$('capBtn').classList.add('faint');}
music();}
let last=performance.now(),manual=false;
function loop(now){requestAnimationFrame(loop);const ms=now-last;last=now;if(shooting||manual)return;frame(ms/1000);draw();
if(warm>0)warm-=ms;else if(ms<100&&!document.hidden){frameAvg+=(ms-frameAvg)*.05;qTimer+=ms;if(frameAvg>23&&quality<3){if(qTimer>2500){quality++;applySize();qTimer=0;frameAvg=16.7;}}else if(frameAvg<19&&quality>0){if(qTimer>5000){quality--;applySize();qTimer=0;}}else qTimer=0;}}
