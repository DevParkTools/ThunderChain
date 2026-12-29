'use strict';
const card=document.createElement('canvas'); card.width=card.height=1080; let cardBlob=null,overAt=0;
function makeCard(){const c=card.getContext('2d');let g=c.createRadialGradient(540,430,40,540,540,800);g.addColorStop(0,'#2a2a78');g.addColorStop(1,'#060818');c.fillStyle=g;c.fillRect(0,0,1080,1080);c.lineCap='round';c.shadowBlur=30;c.shadowColor='#68e8ff';for(let k=0;k<7;k++){let x=rnd(0,1080),y=-20;c.beginPath();c.moveTo(x,y);while(y<1100){x+=rnd(-70,70);y+=rnd(50,110);c.lineTo(x,y);}c.strokeStyle='rgba(150,230,255,'+(k<2?.5:.18)+')';c.lineWidth=k<2?7:3;c.stroke();}
c.textAlign='center';const font=(s,w=900)=>c.font=w+' '+s+'px Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';c.fillStyle='#fff';font(70);c.fillText('⚡ 새벽 3시 모기 전쟁',540,150);font(42,800);c.fillStyle='#bfe9ff';c.fillText(G.one?'한 방에 잡은 모기':'최고 연쇄',540,285);font(270);c.fillStyle='#ffe066';c.shadowColor='#ffb02e';c.fillText('×'+(G.one?G.one.n:G.best),540,540);c.shadowColor='#68e8ff';c.fillStyle='#fff';font(96);c.fillText(G.one?grade(G.one.n):'⭐ '+G.score.toLocaleString(),540,710);font(48,800);c.fillText(G.one?'탭 한 번, '+G.one.total+'마리 중':G.run==='campaign'?ST_NAMES[G.stage]+' · 웨이브 '+G.wave:MODES.find(m=>m[0]===G.run)[2]+' · 웨이브 '+G.wave,540,800);c.fillStyle='rgba(104,232,255,.16)';c.fillRect(70,865,940,145);font(46);c.fillStyle='#fff';c.fillText('혼자만 안 물리는 친구 태그하기',540,954);
$('shareImg').src=card.toDataURL('image/png');cardBlob=null;card.toBlob(b=>{cardBlob=b;});}
function gameOver(win){if(G.mode==='over')return;if(Versus.on){G.hp=hpMax();Versus.count=Math.max(0,Versus.count-10);toast('강아지가 깼습니다. 10마리 감점');flash(.6);shake(1);return;}G.mode='over';overAt=performance.now();sfxBoom(1);shake(1);if(real()){if(win&&G.run!=='timed')addCoin(300);else addCoin(G.score/600);record();if(win&&PRO.run&&PRO.run.run===G.run)PRO.run=null;persist();}G.won=win;onOver(win);makeCard();show('over');$('retryBtn').textContent=win?'↻ 한 번 더':'↻ 다시';}
function retry(){if(G.mode!=='over'||performance.now()-overAt<280)return;if(G.one){oneTap();return;}if(G.won){startRun(G.run,G.stage);return;}const d=JSON.parse(G.checkpoint);const best=G.best;loadRun(d);G.best=best;G.hp=hpMax();startWave();}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
async function share(blobs,names){const files=blobs.map((b,i)=>new File([b],names[i],{type:'image/png'}));if(navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files,title:'새벽 3시 모기 전쟁'});return;}catch(e){if(e.name==='AbortError')return;}}for(let i=0;i<blobs.length;i++){download(blobs[i],names[i]);await new Promise(r=>setTimeout(r,350));}}

let shotBlobs=[],shooting=false;
const SCENES=[
{n:150,cam:[0,27,19,0,0,1,42],th:0,strikes:[[4,6,110]],t:.32},
{n:170,cam:[-17,17,17,0,1,0,44],th:3,strikes:[[-6,3,130],[7,-4,50]],t:.36},
{n:160,cam:[0,40,4,0,0,0,44],th:2,strikes:[[7,0,60],[-7,0,60],[0,8,40],[0,-8,40]],t:.3},
{n:170,cam:[14,19,20,0,1,0,44],th:4,nova:1,t:.27},
{n:80,boss:1,w:.6,cam:[9,11,17,0,2.5,-3,46],th:2,strikes:[[0,-9,70]],t:.24},
{n:120,inner:3.2,w:.35,cam:[7,10,15,0,2,0,50],th:1,strikes:[[4,3,45]],t:.2},
{n:150,w:.35,cam:[14,10,18,3,.5,3,42],th:0,strikes:[[6,6,70]],t:.18},
{n:180,w:.6,cam:[-2,30,-16,0,0,1,42],th:1,strikes:[[8,8,90],[-8,-6,60]],t:.45}];
const nextFrame=()=>new Promise(r=>requestAnimationFrame(r));
async function makeShots(){if(shooting)return;initAudio();shooting=true;const prev={mode:G.mode,auto:G.auto,sound:opts.sound,flash:opts.flash,shake:opts.shake,bloom:opts.bloom,q:quality,relics:G.relics,stage:G.stage,run:G.run,build:G.demoBuild,shield:G.shield,timeLeft:G.timeLeft,wave:G.wave,score:G.score,hp:G.hp,best:G.best,gauge:G.gauge,fever:G.fever,cp:G.checkpoint,slot:G.slot};
const keep=prev.mode!=='title'&&prev.mode!=='hub'?ENEMIES.filter(e=>e.on).map(e=>({...e})):[];
if(capture)setCapture(0);opts.sound=false;opts.flash=false;opts.shake=false;opts.bloom=true;quality=0;renderer.setPixelRatio(1);renderer.setSize(1080,1080,false);sizeTargets(1080,1080);pLimit=1;camera.clearViewOffset();camera.aspect=1;shotBlobs=[];const grid=$('shotGrid');grid.innerHTML='';
for(let s=0;s<8;s++){const c=SCENES[s];clearAll();clearTrail();G.mode='shot';G.fever=0;G.reel=0;G.auto=true;zoom=shakeA=flashA=hitstop=slow=comboT=0;G.wave=6;G.event=-1;G.demoBuild={chain:96,jump:.7,power:2};recalc();setStage([0,4,5,7,8,3,6,9][s]);G.plain=false;theme.copy(TIERS[c.th]);themeTo.copy(theme);wScale=c.w||.8;
override=()=>{const k=c.cam;camera.position.set(k[0],k[1],k[2]);camera.lookAt(k[3],k[4],k[5]);camera.fov=k[6];camera.aspect=1;camera.updateProjectionMatrix();};override();
swarm(c.n,c.inner||4,14.5);if(c.boss)spawn(BOSSES[8],0,-9);for(const e of ENEMIES)if(e.on)e.vis=1;
sim(.016,.016);if(c.strikes)for(const k of c.strikes)strike(k[0],k[1],k[2]);if(c.nova)nova();
for(let t=0;t<c.t;t+=1/60){sim(1/60,0);updBolts(1/60);comp.uniforms.uHeat.value=.45;comp.uniforms.uFlash.value=0;comp.uniforms.uAb.value=.003;draw();}
draw();const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));shotBlobs.push(blob);const img=document.createElement('img');img.src=URL.createObjectURL(blob);img.alt='장면 '+(s+1);img.onclick=()=>download(blob,`mosquito_${s+1}.png`);grid.appendChild(img);await nextFrame();}
override=null;wScale=1;clearAll();opts.sound=prev.sound;opts.flash=prev.flash;opts.shake=prev.shake;opts.bloom=prev.bloom;quality=prev.q;bloomCleared=false;G.relics=prev.relics;G.run=prev.run;G.demoBuild=prev.build;recalc();setStage(prev.stage);Object.assign(G,{shield:prev.shield,timeLeft:prev.timeLeft,wave:prev.wave,score:prev.score,hp:prev.hp,best:prev.best,gauge:prev.gauge,fever:prev.fever,checkpoint:prev.cp,slot:prev.slot});G.auto=prev.auto;
if(prev.mode==='title'||prev.mode==='hub'){G.mode=prev.mode;G.plain=true;swarm(60,6,15);G.plain=false;}else{G.mode=prev.mode==='play'?'pause':prev.mode;for(const k of keep){const e=spawn(k.d,k.x,k.z);if(e){e.hp=k.hp;e.max=k.max;if(k.d.boss)G.boss=e;}}}
shooting=false;layout();show('shots');shotsFrom=prev.mode;}
let shotsFrom='title';
function closeShots(){if(shotsFrom==='title'){G.mode='title';show('title');}else if(shotsFrom==='hub'){openHub();}else if(shotsFrom==='over'){G.mode='over';show('over');}else if(shotsFrom==='up'){G.mode='up';show('up');}else{G.mode='play';show(null);}layout();}
function fromSettings(fn){beforeSet=null;if(setFrom==='play')G.mode='play';show(null);fn();}
