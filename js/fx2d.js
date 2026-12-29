'use strict';
const fxc=document.createElement('canvas'); fxc.id='fx'; stage.insertBefore(fxc,$('combo')); const fg=fxc.getContext('2d');
let fxW=0,fxH=0,fxD=1,fxDirty=false;
const NUMS=[],NSTR=[]; for(let i=0;i<80;i++)NUMS.push({t:0,x:0,y:0,s:'',c:0}); let nHead=0;
const COINS=[]; for(let i=0;i<60;i++)COINS.push({t:0,x:0,y:0,vx:0,vy:0}); let cHd=0;
const CONF=[]; for(let i=0;i<260;i++)CONF.push({t:0,x:0,y:0,vx:0,vy:0,a:0,va:0,c:0}); let fHead=0;
const CCOL=['#68e8ff','#c38bff','#ffe066','#ff6fd8','#7dffa0','#ffffff'],NCOL=['#ffffff','#ffe066'];
function screenOf(x,y,z){V.set(x,y,z).project(camera);XS.sx=(V.x+1)*.5*W;XS.sy=(1-V.y)*.5*H;}
const quiet=()=>capture>0||shooting;
function damageNumber(e,dmg,crit){if(!opts.num||quiet()||G.mode!=='play')return;if(!crit&&!e.d.boss&&(XS.numSkip++%4))return;const v=Math.max(1,Math.min(9999,Math.round(dmg*10)));const n=NUMS[nHead];nHead=(nHead+1)%NUMS.length;screenOf(e.x,1.4*e.size,e.z);n.x=XS.sx+rnd(-12,12);n.y=XS.sy;n.t=.7;n.c=crit?1:0;n.s=NSTR[v]||(NSTR[v]=String(v));}
function coinBurst(x,z,n){if(quiet())return;screenOf(x,1,z);for(let i=0;i<n;i++){const c=COINS[cHd];cHd=(cHd+1)%COINS.length;c.x=XS.sx;c.y=XS.sy;c.vx=rnd(-260,260);c.vy=rnd(-420,-120);c.t=rnd(.8,1.15);}}
function confetti(n){if(quiet())return;for(let i=0;i<n;i++){const c=CONF[fHead];fHead=(fHead+1)%CONF.length;const left=i&1;c.x=left?-10:W+10;c.y=rnd(H*.35,H*.85);c.vx=(left?1:-1)*rnd(W*.25,W*.9);c.vy=rnd(-H*.8,-H*.25);c.a=rnd(0,TAU);c.va=rnd(-9,9);c.t=rnd(1.3,2.4);c.c=i%CCOL.length;}}
function drawFx(dt){const d=Math.min(1.5,window.devicePixelRatio||1);if(fxW!==W||fxH!==H||fxD!==d){fxW=W;fxH=H;fxD=d;fxc.width=Math.round(W*d);fxc.height=Math.round(H*d);}
const lines=G.fever>0&&G.mode==='play'&&!quiet()&&opts.flash;let live=lines;
for(const n of NUMS)if(n.t>0){live=true;break;}if(!live)for(const c of COINS)if(c.t>0){live=true;break;}if(!live)for(const c of CONF)if(c.t>0){live=true;break;}
if(!live){if(fxDirty){fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,fxc.width,fxc.height);fxDirty=false;}return;}
fxDirty=true;fg.setTransform(d,0,0,d,0,0);fg.clearRect(0,0,W,H);
if(lines){fg.strokeStyle='rgba(255,255,255,.28)';fg.lineWidth=2;fg.beginPath();const cx=W/2,cy=H/2,R1=Math.hypot(cx,cy);for(let i=0;i<34;i++){const a=hash(i)*TAU,k=(simT*(1.6+hash(i+9))+hash(i+3))%1,r0=R1*(.55+k*.5),r1=r0+R1*.12*k;fg.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);fg.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);}fg.stroke();}
fg.textAlign='center';fg.lineWidth=3;fg.strokeStyle='rgba(0,0,0,.65)';
for(let pass2=0;pass2<2;pass2++){fg.font=pass2?'900 26px system-ui,sans-serif':'900 16px system-ui,sans-serif';fg.fillStyle=NCOL[pass2];for(const n of NUMS){if(n.t<=0||n.c!==pass2)continue;fg.globalAlpha=Math.min(1,n.t*3);const y=n.y-(.7-n.t)*55;fg.strokeText(n.s,n.x,y);fg.fillText(n.s,n.x,y);}}
for(const n of NUMS)if(n.t>0)n.t-=dt;
fg.globalAlpha=1;fg.fillStyle='#ffd23c';for(const c of COINS){if(c.t<=0)continue;c.t-=dt;if(c.t<.55){const k=Math.min(1,dt*9);c.x+=(40-c.x)*k;c.y+=(24-c.y)*k;}else{c.vy+=900*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;}fg.beginPath();fg.ellipse(c.x,c.y,6*Math.abs(Math.cos(c.t*14))+1,7,0,0,TAU);fg.fill();}
for(const c of CONF){if(c.t<=0)continue;c.t-=dt;c.vy+=H*.9*dt;c.vx*=1-1.4*dt;c.vy*=1-1.1*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.va*dt;fg.globalAlpha=Math.min(1,c.t*1.5);fg.fillStyle=CCOL[c.c];const co=Math.cos(c.a),si=Math.sin(c.a),w=5,h=3*Math.abs(Math.cos(c.a*1.7))+1;fg.setTransform(d*co,d*si,-d*si,d*co,d*c.x,d*c.y);fg.fillRect(-w,-h,w*2,h*2);}
fg.setTransform(d,0,0,d,0,0);fg.globalAlpha=1;}
