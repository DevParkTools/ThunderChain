'use strict';
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.6),hit=new THREE.Vector3();
const aim=new THREE.Vector3(0,0,6); let aimShow=0,joyX=0,joyY=0,joyId=null; const keys=new Set();
function moveAim(dx,dz){aim.x+=dx;aim.z+=dz;const d=Math.hypot(aim.x,aim.z);if(d>R){aim.x*=R/d;aim.z*=R/d;}}
function zap(x,z){if(G.mode!=='play')return;if(G.one){oneShot(x,z);return;}if(G.fever<=0&&!G.auto){if(G.charge<1)return;G.charge-=1;}if(onTap(x,z))return;strike(x,z);}
function zapAim(){const i=(markN++,nearest(aim.x,aim.z,5));if(i>=0)zap(ENEMIES[i].x,ENEMIES[i].z);else{const e=densest();if(e&&Math.hypot(joyX,joyY)<.1&&!keys.size){aim.set(e.x,0,e.z);zap(e.x,e.z);}else zap(aim.x,aim.z);}}
function ult(){if(G.mode==='play'&&G.gauge>=1)startFever();}
canvas.addEventListener('pointerdown',ev=>{ev.preventDefault();initAudio();if(capture){$('capBtn').classList.remove('faint');capHide=2.2;}if(G.mode!=='play')return;const r=canvas.getBoundingClientRect();ndc.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);if(ray.ray.intersectPlane(plane,hit)){aim.set(hit.x,0,hit.z);moveAim(0,0);zap(aim.x,aim.z);}});
canvas.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse'||G.mode!=='play')return;const r=canvas.getBoundingClientRect();ndc.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);if(ray.ray.intersectPlane(plane,hit)){aim.set(hit.x,0,hit.z);moveAim(0,0);aimShow=2;}});
const joy=$('joy'),knob=$('knob');
function joyMove(ev){const r=joy.getBoundingClientRect();let x=(ev.clientX-r.left-r.width/2)/(r.width*.38),y=(ev.clientY-r.top-r.height/2)/(r.height*.38);const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}joyX=x;joyY=y;knob.style.transform=`translate(${x*36}px,${y*36}px)`;}
function joyReset(){joyId=null;joyX=joyY=0;knob.style.transform='';}
joy.addEventListener('pointerdown',ev=>{ev.preventDefault();initAudio();joyId=ev.pointerId;joy.setPointerCapture(ev.pointerId);joyMove(ev);});
joy.addEventListener('pointermove',ev=>{if(ev.pointerId===joyId)joyMove(ev);});
for(const t of['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(t,ev=>{if(ev.pointerId===joyId)joyReset();});
$('zapBtn').addEventListener('pointerdown',ev=>{ev.preventDefault();initAudio();zapAim();});
$('ultBtn').addEventListener('pointerdown',ev=>{ev.preventDefault();initAudio();ult();});
$('skillBtn').addEventListener('pointerdown',ev=>{ev.preventDefault();initAudio();useSkill();});
$('skillBtn').addEventListener('click',ev=>{if(ev.detail===0)useSkill();});
for(const id of['zapBtn','ultBtn'])$(id).addEventListener('click',ev=>{if(ev.detail===0)(id==='zapBtn'?zapAim:ult)();});
const on=(id,fn)=>$(id).addEventListener('click',ev=>{initAudio();fn(ev);ev.currentTarget&&ev.currentTarget.blur&&ev.currentTarget.blur();});
on('startBtn',slotsView); on('hubBack',slotsView); on('hubSet',openSettings); on('slotBack',()=>show('title')); on('reelBtn',reels); on('oneBtn',oneTap); on('pgPrev',()=>{pg--;fitUI();}); on('pgNext',()=>{pg++;fitUI();}); $('shareImg').addEventListener('load',fitUI); $('shotGrid').addEventListener('load',fitUI,true); on('oneX',goTitle); if(friend)$('dare').textContent='친구는 한 방에 '+friend+'마리 잡았습니다'; on('demoBtn',demo); on('shotBtn',makeShots); on('titleSet',openSettings); on('setBtn',openSettings); on('setClose',closeSettings);
on('setReel',()=>fromSettings(reels)); on('setShot',()=>fromSettings(makeShots)); on('setHome',()=>{if(G.slot>=0&&setFrom!=='hub'){beforeSet=null;backToHub();}else goTitle();});
on('retryBtn',retry); on('overHome',()=>{if(G.slot>=0)backToHub();else goTitle();}); on('shareBtn',()=>{if(G.one){shareOne();return;}if(cardBlob)share([cardBlob],['mosquito_score.png']);});
on('shotClose',closeShots); on('saveAll',()=>share(shotBlobs,shotBlobs.map((b,i)=>`mosquito_${i+1}.png`)));
on('autoBtn',()=>{if(G.auto){setAuto(false);G.slot>=0?(loadRun(JSON.parse(G.checkpoint)),startWave()):goTitle();}else{if(G.mode==='play'){G.checkpoint=snapshot();save();}G.plain=false;setAuto(true);G.toSpawn=0;autoT=0;feverT=6;}});
on('setSave',()=>exportSave()); on('setFull',()=>{const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(d.requestFullscreen)d.requestFullscreen().catch(()=>toast('전체화면을 지원하지 않아요'));else toast('홈 화면에 추가하면 전체화면이 돼요');}); on('setRetry',()=>{if(setFrom!=='play'||!G.checkpoint||G.auto){toast('게임 중에만 쓸 수 있어요');return;}const run=G.run,st=G.stage;show(null);startRun(run,run==='campaign'?st:0);});
on('camBtn',()=>setCapture(1));
on('capBtn',()=>setCapture(capture===1?2:0));
$('over').addEventListener('pointerdown',ev=>{if(!ev.target.closest('button,img'))retry();});
for(const b of document.querySelectorAll('.opt'))b.addEventListener('click',()=>{initAudio();const k=b.dataset.opt;opts[k]=!opts[k];store.set('opts',opts);syncOpts();});
addEventListener('keydown',ev=>{const k=ev.code;if(ev.repeat&&!k.startsWith('Arrow'))return;initAudio();
if(k==='Escape'){if(current==='settings')closeSettings();else if(current==='shots')closeShots();else if(capture)setCapture(0);else if(current==='slots')show('title');else if(current==='hub')slotsView();else openSettings();return;}
if(k==='KeyC'&&!current){setCapture((capture+1)%3);return;}
if(k==='KeyP'&&!current){$('autoBtn').click();return;}
if(current==='over'){if(k==='Space'||k==='Enter'||k==='KeyR'){ev.preventDefault();retry();}return;}
if(current==='up'){const i=['Digit1','Digit2','Digit3'].indexOf(k);if(i>=0)pick(i);return;}
if(G.mode!=='play')return;
if(k==='Space'){ev.preventDefault();zapAim();return;}
if(k==='KeyF'||k==='ShiftLeft'){ult();return;}
if(k==='KeyE'){useSkill();return;}
if(/^(Arrow|Key[WASD])/.test(k)){ev.preventDefault();keys.add(k);}});
addEventListener('keyup',ev=>keys.delete(ev.code));
addEventListener('blur',()=>{keys.clear();joyReset();});
document.addEventListener('contextmenu',ev=>ev.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.mode==='play'&&!G.auto)openSettings();if(ac)ac.suspend();}else if(ac)ac.resume();});
const coarse=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
document.body.classList.toggle('desk',!coarse);
addEventListener('pointerdown',ev=>{if(ev.pointerType==='touch'&&document.body.classList.contains('desk')){document.body.classList.remove('desk');fitCamera();}},true);
let rz=0; const onResize=()=>{if(shooting)return;cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{layout();joyReset();});};
addEventListener('resize',onResize); addEventListener('orientationchange',()=>setTimeout(onResize,250));
