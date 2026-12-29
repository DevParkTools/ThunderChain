'use strict';
const CHAINS=[]; for(let i=0;i<14;i++)CHAINS.push({on:false,t:0,n:0,next:0,count:0,power:1,idx:new Int16Array(240),id:new Int32Array(240),par:new Int16Array(240),at:new Float32Array(240),px:new Float32Array(240),py:new Float32Array(240),pz:new Float32Array(240)}); let cHead=0,ripHead=0;
const mark=new Int32Array(MAXE); let markN=0;
function nearest(x,z,max){let best=-1,bd=max*max;for(let i=0;i<MAXE;i++){const e=ENEMIES[i];if(!e.on||e.hp<=0||e.hidden||mark[i]===markN)continue;const dx=e.x-x,dz=e.z-z,d=dx*dx+dz*dz-(e.d.boss?6:0);if(d<bd){bd=d;best=i;}}return best;}
function addNode(c,i,par,at){const n=c.n++;c.idx[n]=i;c.id[n]=ENEMIES[i].uid;c.par[n]=par;c.at[n]=at;mark[i]=markN;}
function ripple(x,z,speed){ripples[ripHead].set(x,z,0,speed);ripHead=(ripHead+1)%8;}
function strike(x,z,limit,quiet){const c=CHAINS[cHead];cHead=(cHead+1)%CHAINS.length;const max=Math.min(240,limit||(G.fever>0?Math.max(110,chainMax()*2):chainMax()));markN++;const first=nearest(x,z,4.5*(1+ST.pick));ripple(x,z,9);
c.on=false;c.n=0;c.next=0;c.t=0;c.count=0;c.power=ST.power;
const e=first>=0?ENEMIES[first]:null,tx=e?e.x:x,tz=e?e.z:z;onStrike(tx,tz,quiet,limit);
tmpC.copy(theme).lerp(white,.15);
bolt(tx+rnd(-3,3),26,tz-4,tx,e?.7:0,tz,max>50?1.15:.9,.38,tmpC,2);bolt(tx+rnd(-2,2),26,tz-4,tx,.5,tz,.32,.24,tmpC,1);
ring(tx,.2,tz,3.4,.45,theme);spark(tx,.6,tz,quiet?8:18,tmpC,9,1.1,9);if(!quiet){flash(.16);shake(.25);}sfxZap(!quiet);
if(!e)return 0;
addNode(c,first,-1,0);const jr=jumpR()*(G.fever>0||limit?1.6:1),br=2+ST.branch;
for(let head=0;head<c.n&&c.n<max;head++){const a=ENEMIES[c.idx[head]];if(a.d.trait==='insul'&&head>0)continue;const forks=(head===0?br+2:br)+(a.d.trait==='conduct'||G.event===6?3:0);for(let b=0;b<forks&&c.n<max;b++){const j=nearest(a.x,a.z,jr);if(j<0)break;addNode(c,j,head,c.at[head]+.035+b*.012+c.n*.0022);}}
if(c.n<max&&(G.fever>0||limit))for(let head=0;head<c.n&&c.n<max;head++){const a=ENEMIES[c.idx[head]],j=nearest(a.x,a.z,14);if(j<0)break;addNode(c,j,head,c.at[head]+.05+c.n*.0022);}
c.on=true;if(!quiet&&ST.echo>0&&Math.random()<ST.echo){G.echoT=.28;G.echoX=tx;G.echoZ=tz;}return c.n;}
function hurt(e,dmg){if(e.hp<=0||e.hidden)return;if(e.sh>0){e.sh--;e.pop=.3;ring(e.x,.6,e.z,e.size*1.8,.3,white);return;}
if(e.d.trait==='armor')dmg=Math.min(dmg,1+ST.power*.2);if(Math.random()<ST.crit){dmg*=2+ST.critMul;spark(e.x,1.4,e.z,6,white,7,1,9);}if(e.d.boss)dmg*=1+ST.boss;
e.hp-=dmg;onHit(e,dmg,dmg>=2+ST.power);if(!e.d.boss&&e.hp>0&&e.hp<=e.max*ST.execute)e.hp=0;if(ST.chill&&!e.d.boss)e.slow=2;if(ST.freeze&&!e.d.boss&&Math.random()<ST.freeze)e.slow=-1.6;if(ST.burn&&e.hp>0)e.burn=3;
e.shock=e.hp<=0?.2:.14;e.pop=.3;}
function updChains(dt){if(G.echoT>0){G.echoT-=dt;if(G.echoT<=0)strike(G.echoX,G.echoZ,0,true);}
for(const c of CHAINS){if(!c.on)continue;c.t+=dt;while(c.next<c.n&&c.at[c.next]<=c.t){const k=c.next++,e=ENEMIES[c.idx[k]];if(!e.on||e.uid!==c.id[k]){const p=c.par[k]<0?k:c.par[k];c.px[k]=c.px[p];c.py[k]=c.py[p];c.pz[k]=c.pz[p];continue;}c.px[k]=e.x;c.py[k]=.65*e.size;c.pz[k]=e.z;const p=c.par[k];c.count++;tmpC.copy(TIERS[tierOf(c.count)]).lerp(theme,.4);tint(tmpC,c.count);if(p>=0){bolt(c.px[p],c.py[p],c.pz[p],e.x,c.py[k],e.z,c.count>40?.34:.5,.3,tmpC,c.n<40||k%3===0?.8:0);}hurt(e,c.power);if(ST.pull&&!e.d.boss&&k>0){const q=.18*ST.pull;e.x+=(c.px[0]-e.x)*q;e.z+=(c.pz[0]-e.z)*q;}spark(e.x,c.py[k],e.z,3,tmpC,6,.65,6);if(k%6===0)ring(e.x,.15,e.z,1.8,.3,tmpC);showCombo(c.count);sfxTick(c.count);onChain(c.count);
if(c.count===10||c.count===25){shake(.3);}if(c.count===30){hitstop=.07;shake(.45);}if(c.count===50){slow=.55;zoom=1;flash(.22);sfxBoom(.6);}if(c.count===100){hitstop=.11;slow=.9;zoom=1.3;flash(.45);shake(1);sfxBoom(1);if(!G.reel)banner('⚡ ×100 ⚡');}}
if(c.next>=c.n&&c.t>c.at[c.n-1]+.1)c.on=false;}}
const real=()=>G.slot>=0&&!G.auto&&!G.reel;
function addCoin(n){if(!real())return;n=Math.max(1,Math.round(n*(1+ST.coin)*(1+.4*(G.storm||0))));PRO.coins+=n;PRO.stats.coins+=n;}
function kill(e){const d=e.d;e.on=false;alive--;G.kills++;Versus.count++;onKill(e);const ev=G.event===4?2:G.event===5?3:1;G.score+=Math.round(d.score*ev*(G.fever>0?2:1)*(1+ST.score));if(G.fever<=0&&G.mode==='play')G.gauge=Math.min(1,G.gauge+(d.boss?.3:.014*Math.min(3,d.size*d.size))*(1+ST.feverGain));
if(real()){PRO.stats.kills++;if(d.trait==='gold')addCoin(8);else if(Math.random()<(G.event===1?.5:.06))addCoin(1+G.stage*.3);}
tmpC.copy(d.col).lerp(white,.45);spark(e.x,.7*e.size,e.z,d.boss?160:e.size>1.3?14:6,tmpC,d.boss?18:8,d.boss?2.2:.75,d.boss?16:8);ring(e.x,.2,e.z,e.size*2.1,.35,theme);
if(d.boss){flash(.6);shake(1.2);slow=.9;zoom=1.2;sfxBoom(1);ripple(e.x,e.z,20);if(real()){PRO.stats.bosses++;addCoin(40+G.stage*15);}if(G.boss===e)G.boss=null;}
if(d.trait==='split'&&!e.mini)for(let i=0;i<2;i++){const m=spawn(d,e.x+rnd(-1,1),e.z+rnd(-1,1));if(m){m.mini=true;m.size*=.65;m.hp=m.max=1;m.vis=.5;}}
const bomb=d.trait==='bomb',chance=ST.blast&&Math.random()<.1+ST.blast*.07;if(bomb||chance){const rr=2.4+ST.blastR+(bomb?.8:0);ring(e.x,.4,e.z,rr,.4,white);for(const o of ENEMIES)if(o.on&&o!==e&&o.hp>0&&(o.x-e.x)**2+(o.z-e.z)**2<rr*rr)hurt(o,bomb?2+ST.power:ST.power);}}
function nova(){banner('💥');flash(.75);shake(1.5);slow=1.2;zoom=1.6;hitstop=.12;sfxBoom(1.2);ripple(0,0,19);ripples[(ripHead+7)%8].w=19;
for(let i=0;i<4;i++)ring(0,.3+i*.5,0,13+i*5,.7+i*.16,i%2?white:theme);
spark(0,2.5,0,300,theme,30,1.2,22);spark(0,2.5,0,90,white,20,.9,26);
for(let i=0;i<18;i++){const a=i/18*TAU;bolt(0,3.5,0,Math.cos(a)*15,.3,Math.sin(a)*15,.8,.55,i%2?theme:white,2);}
for(const e of ENEMIES)if(e.on&&e.hp>0){e.hidden=false;e.sh=0;if(e.d.boss)hurt(e,(G.plain?18:8+ST.power*3+ST.nova*8));else{e.hp=0;e.shock=.1+Math.hypot(e.x,e.z)*.028;e.pop=.3;}}}
function startFever(){if(G.one)return;if(G.fever>0)return;G.fever=5.5+ST.feverDur;G.gauge=0;G.gaugeFull=0;G.pending=.1;if(real())PRO.stats.fevers++;banner('🔥 FEVER 🔥');flash(.4);shake(.8);zoom=1;sfxChime(1);sfxBoom(.7);$('ultBtn').classList.remove('ready');}
function densest(){let best=null,bs=-1;for(let k=0;k<14;k++){const e=ENEMIES[(Math.random()*MAXE)|0];if(!e.on||e.hp<=0||e.hidden)continue;let s=Math.random()+(e.d.boss?6:0);for(let i=0;i<MAXE;i+=3){const o=ENEMIES[i];if(o.on&&(o.x-e.x)**2+(o.z-e.z)**2<25)s++;}if(s>bs){bs=s;best=e;}}if(best)return best;for(const e of ENEMIES)if(e.on&&e.hp>0&&!e.hidden)return e;return null;}
const cdMax=()=>SKILLS[PRO.skill][3]*Math.max(.4,1-ST.cd);
function useSkill(){if(G.one)return;if(G.mode!=='play'||G.cd>0||G.auto||G.run==='shot')return;const k=PRO.skill;G.cd=cdMax();if(real())PRO.stats.skills++;banner(SKILLS[k][0]);sfxChime(0);flash(.2);
if(k===0)G.stop=4;else if(k===1){G.buff=2.4;G.buffKind=1;G.turretT=0;}else if(k===2){G.shield+=3;ring(0,1,0,5,.6,white);}else if(k===3){for(const e of ENEMIES)if(e.on&&!e.d.boss){e.x+=(aim.x-e.x)*.82+rnd(-1,1);e.z+=(aim.z-e.z)*.82+rnd(-1,1);}ring(aim.x,.3,aim.z,7,.6,theme);}else if(k===4){G.zone=6;G.zx=aim.x;G.zz=aim.z;}else if(k===5){G.buff=8;G.buffKind=5;G.turretT=0;}else if(k===6)nova();else{G.hp=Math.min(hpMax(),G.hp+hpMax()*.4);spark(0,2,0,80,tmpC.set(0x66ff99),8,1,12);}}
