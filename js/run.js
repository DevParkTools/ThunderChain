'use strict';
let hitstop=0,slow=0,zoom=0,shakeA=0,flashA=0;
const shake=v=>{if(opts.shake)shakeA=Math.min(1.5,shakeA+v*.7);};
const flash=v=>{if(opts.flash)flashA=Math.min(.75,Math.max(flashA,v));};
let comboT=0,comboV=0,comboShown=0,bannerT=0;
const comboEl=$('combo'),comboN=$('comboN'),bannerEl=$('banner');
function showCombo(n){if(G.mode==='title'||G.mode==='over')return;if(comboT<=0){comboV=0;}if(n>=comboV){comboV=n;comboT=1.3;}G.heat=Math.max(G.heat,n);G.best=Math.max(G.best,n);}
function banner(t){bannerEl.textContent=t;bannerT=1.2;}
function updOverlay(dt){if(comboT>0){comboT-=dt;if(comboV>1&&!hideText()){comboEl.classList.remove('hidden');if(comboShown!==comboV){comboShown=comboV;comboN.textContent='×'+comboV;comboEl.style.color='#'+TIERS[tierOf(comboV)].getHexString();}const k=Math.max(0,comboT-1.15)*3;comboEl.style.opacity=Math.min(1,comboT*3);comboEl.style.transform='scale('+(1+k+Math.min(.3,comboV/300))+')';}else comboEl.classList.add('hidden');}else if(comboShown){comboShown=0;comboV=0;comboEl.classList.add('hidden');}
if(bannerT>0){bannerT-=dt;bannerEl.style.opacity=hideText()?0:clamp(bannerT*3,0,1);bannerEl.style.transform='scale('+(1+Math.max(0,bannerT-.9)*2)+')';}else bannerEl.style.opacity=0;}
let capture=0;
const hideText=()=>capture>0&&!G.reel;

const owned=id=>G.relics[id]||0;
let choices=[],upAt=0;
function roll(exclude){let sum=0;const w=[];for(const R0 of RELICS){const v=owned(R0.id)>=R0.max||exclude.includes(R0)?0:[10,4+ST.luck*1.5,1+ST.luck][R0.rare];w.push(v);sum+=v;}let t=Math.random()*sum;for(let i=0;i<w.length;i++){t-=w[i];if(t<0&&w[i])return RELICS[i];}return RELICS[0];}
function offer(){const list=[owned(0)<RELICS[0].max&&Math.random()<.6?RELICS[[0,0,1][(Math.random()*3)|0]]:roll([])];if(owned(list[0].id)>=list[0].max)list[0]=roll([]);while(list.length<3)list.push(roll(list));choices=list;if(G.auto){pick(0);return;}G.mode='up';const c=$('cards');c.innerHTML='';list.forEach((u,i)=>{const b=document.createElement('button');b.className='card';b.style.borderColor=['#8cc8ff88','#c38bff','#ffe066'][u.rare];b.innerHTML=`<i>${u.ic}</i><b>${u.name}</b><small>${u.desc}</small><small>${['일반','희귀','전설'][u.rare]} ${owned(u.id)}/${u.max}</small>`;b.addEventListener('click',()=>{if(performance.now()-upAt>350)pick(i);});c.appendChild(b);});$('upTitle').textContent='✨ 유물 고르기';upAt=performance.now();show('up');}
function take(u){G.relics[u.id]=owned(u.id)+1;const before=hpMax();recalc();if(hpMax()>before)G.hp+=hpMax()-before;G.hp=Math.min(G.hp,hpMax());if(real()){PRO.stats.relics++;PRO.seen['r'+u.id]=1;}}
function pick(i){take(choices[i]);sfxChime(0);G.wave++;startWave();}
const bossWave=()=>G.run==='campaign'?G.wave===8:G.run==='rush'?true:G.run==='timed'?false:G.wave%5===0;
function startWave(){G.mode='play';show(null);onWaveStart();G.pending=0;G.waveDone=0;G.echoT=0;G.zone=0;G.stop=0;G.buff=0;
if(G.run==='endless')setStage(((G.wave-1)/5|0)%10);else if(G.run==='rush')setStage((G.wave-1)%10);
G.event=(G.run!=='rush'&&G.run!=='timed'&&!bossWave()&&G.wave%3===0)?(G.wave*7+G.stage*3+(G.run==='daily'?daySeed():0))%8:-1;
const total=G.run==='rush'?14:Math.min(320,26+G.wave*11+G.stage*7);G.toSpawn=total;G.spawnT=1.4;G.hp=Math.min(hpMax(),G.hp+ST.regen);G.shield=Math.max(G.shield,Math.round(ST.shield));G.charge=capMax();
const a=Math.random()*TAU,first=Math.min(30,14+G.wave*2);
if(G.wave===1&&G.run!=='rush'){for(let i=0;i<22;i++){const aa=1.55+rnd(-.62,.62),rr=rnd(9.5,13.5);const e=spawn(pool[0],Math.cos(aa)*rr,Math.sin(aa)*rr);if(e){e.vis=1;e.spd=Math.min(e.spd,.85);}}G.toSpawn-=22;}else{const n=Math.min(first,G.toSpawn);cluster(n,13.5,a,.5);G.toSpawn-=n;}
if(bossWave()){const b=BOSSES[G.run==='rush'?(G.wave-1)%10:G.stage];G.boss=spawn(b,Math.cos(a)*14,Math.sin(a)*14);banner('👑 '+b.name);}else banner(G.event>=0?EVENTS[G.event][0]+' '+EVENTS[G.event][1]:'🌊 '+G.wave);
if(G.run==='campaign')toast(ST_NAMES[G.stage]+' '+G.wave+'/8');else toast(MODES.find(m=>m[0]===G.run)[2]+' · '+G.wave);
if(!G.auto){G.checkpoint=snapshot();save();if(G.wave===1&&G.stage===0&&G.run==='campaign'){toast('👆 모기를 탭하면 전기가 나갑니다');toastT=5;}}}
const snapshot=()=>JSON.stringify({run:G.run,stage:G.stage,wave:G.wave,score:G.score,relics:G.relics,hp:G.hp,best:G.best,gauge:G.gauge,timeLeft:G.timeLeft,storm:G.storm});
function persist(){if(G.slot>=0)store.set('slot'+G.slot,PRO);}
function save(){if(G.slot<0||G.auto)return;PRO.run=G.run==='timed'||G.run==='daily'?PRO.run:JSON.parse(snapshot());checkAch();persist();}
let toastT=0;
function toast(t){const el=$('toast');el.textContent=t;el.style.opacity=hideText()?0:1;toastT=2.2;}
function statVal(k){return k==='cleared'?PRO.cleared:k==='seen'?Object.keys(PRO.seen).length:k==='chain'?PRO.best:k==='score'?PRO.top:PRO.stats[k]||0;}
function checkAch(){if(G.slot<0)return;let got=null;for(const a of ACH)if(!PRO.ach[a.id]&&statVal(a.key)>=a.need){PRO.ach[a.id]=1;PRO.coins+=a.coin;got=a;}if(got){toast('🏆 '+got.name+'  +'+got.coin+'💰');sfxChime(1);}}
function record(){if(G.slot<0||G.auto)return;PRO.top=Math.max(PRO.top,G.score);PRO.best=Math.max(PRO.best,G.best);checkAch();persist();}
function setAuto(v){G.auto=v;$('autoBtn').style.borderColor=v?'#ffe066':'';if(v&&G.mode==='up')pick(0);}
function loadRun(d){endOne();clearAll();G.demoBuild=null;G.plain=false;G.run=d.run||'campaign';G.relics=Object.assign({},d.relics||{});G.wave=d.wave||1;G.score=d.score||0;recalc();setStage(d.stage||0);G.hp=d.hp>0?Math.min(hpMax(),Math.max(10,d.hp)):hpMax();G.best=d.best||0;G.gauge=d.gauge||0;G.fever=0;G.gaugeFull=0;G.charge=capMax();G.shield=0;G.cd=0;G.event=-1;G.reel=0;G.timeLeft=d.timeLeft||90;comboT=0;G.storm=d.storm||0;XS.boss=null;}
function startRun(run,stage){setAuto(false);const d={run,stage};if(run==='daily'){let q=daySeed();d.relics={};for(let i=0;i<4;i++){q=(q*31+17)%RELICS.length;d.relics[q]=1;}d.stage=daySeed()%4;}if(run==='campaign'&&stage){d.relics={0:Math.ceil(stage*.6),13:Math.ceil(stage*.6),3:stage>>2,5:stage>>2};}if(run==='rush'){d.relics={0:3,13:3,3:1};}if(run==='timed'){d.relics={0:3,3:1,5:2};d.timeLeft=90;}if(run==='campaign'||run==='endless')d.storm=PRO.storm||0;loadRun(d);onRunStart();$('skillIc').textContent=SKILLS[PRO.skill][0];startWave();layout();}
function resume(){setAuto(false);loadRun(PRO.run);onRunStart();$('skillIc').textContent=SKILLS[PRO.skill][0];startWave();layout();}
function loadProfile(i){const d=store.get('slot'+i,null);const n=newProfile();if(d&&d.v===2)return Object.assign(n,d,{stats:Object.assign(n.stats,d.stats)});if(d){n.coins=Math.floor((d.top||d.score||0)/40);n.top=d.top||d.score||0;n.best=d.best||0;}return n;}
function openSlot(i){initAudio();G.slot=i;PRO=loadProfile(i);fixProfile();applyLook();persist();hubTab=0;openHub();}
function openHub(){G.mode='hub';if(!alive){G.plain=true;setStage(Math.min(9,PRO.cleared));swarm(50,6,15);G.plain=false;}show('hub');renderHub();}
function backToHub(){setAuto(false);G.reel=0;G.fever=0;record();clearAll();openHub();layout();}
function stageClear(){record();const first=G.stage>=PRO.cleared;if(first)PRO.cleared=G.stage+1;const bonus=80+G.stage*40+(first?150:0);const before=PRO.coins;addCoin(bonus);PRO.run=null;const starLine=onStage(first);checkAch();persist();const got=PRO.coins-before;const lines=[];if(first){ELEMENTS.forEach(e=>{if(e[4]===PRO.cleared)lines.push(e[0]+' '+e[1]+' 해금');});SKILLS.forEach(k=>{if(k[4]===PRO.cleared)lines.push(k[0]+' '+k[1]+' 해금');});}
G.mode='up';const c=$('cards');c.innerHTML='';const b=document.createElement('button');b.className='card';b.style.maxWidth='320px';b.innerHTML=`<i>🏆</i><b>${ST_NAMES[G.stage]} 정복</b><small>${starLine}</small><small>+${got}💰</small><small>${lines.join(' · ')}</small>`;b.addEventListener('click',()=>{if(performance.now()-upAt>350)backToHub();});c.appendChild(b);$('upTitle').textContent='🎉 클리어';upAt=performance.now();show('up');sfxChime(1);flash(.4);}
function waveClear(){if(real()){PRO.stats.waves++;addCoin(6+G.stage*2+G.wave);checkAch();}onWaveClear();
if(G.run==='campaign'&&G.wave>=8){stageClear();return;}if(G.run==='rush'&&G.wave>=10){G.score+=5000;gameOver(true);return;}if(G.run==='daily'&&G.wave>=10){G.score+=3000;gameOver(true);return;}
if(G.run==='timed'){G.wave++;startWave();return;}offer();}
