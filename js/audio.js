'use strict';
let ac=null,master,sfxG,bgmG,zapV=[],toneV=[],boomV,bgm,zapI=0,toneI=0,lastZap=0,lastTick=0,beat=0,nextBeat=0;
function initAudio(){if(ac){if(ac.state==='suspended')ac.resume();return;}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();master=ac.createGain();master.gain.value=.7;sfxG=ac.createGain();sfxG.gain.value=opts.sfx;sfxG.connect(master);bgmG=ac.createGain();bgmG.gain.value=opts.bgm;bgmG.connect(master);let bus=sfxG;const comp2=ac.createDynamicsCompressor();master.connect(comp2);comp2.connect(ac.destination);
const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const noise=(type,f,q)=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(bus);s.start(0,Math.random());return{fl,g};};
const tone=type=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;g.gain.value=0;o.connect(g);g.connect(bus);o.start();return{o,g};};
for(let i=0;i<4;i++)zapV.push({n:noise('bandpass',2600,.8),t:tone('sawtooth')});
for(let i=0;i<6;i++)toneV.push(tone('triangle'));
boomV={n:noise('lowpass',500,.5),t:tone('sine')};
bus=bgmG;
bgm={kick:tone('sine'),bass:tone('sawtooth'),arp:tone('square'),hat:noise('highpass',7000,.7)};
nextBeat=ac.currentTime+.1;}
function env(g,v,d,at){const p=g.gain;p.cancelScheduledValues(at);p.setValueAtTime(0,at);p.linearRampToValueAtTime(v,at+.005);p.exponentialRampToValueAtTime(.0008,at+d);p.setValueAtTime(0,at+d+.01);}
function sweep(o,a,b,d,at){const f=o.frequency;f.cancelScheduledValues(at);f.setValueAtTime(a,at);f.exponentialRampToValueAtTime(b,at+d);}
function sfxZap(big){if(!ac||!opts.sfx)return;const t=ac.currentTime;if(t-lastZap<.05)return;lastZap=t;const v=zapV[zapI++%4];v.n.fl.frequency.setValueAtTime(rnd(1800,4200),t);env(v.n.g,big?.55:.32,big?.3:.16,t);sweep(v.t.o,big?1400:900,70,.16,t);env(v.t.g,.14,.17,t);}
function sfxTick(n){if(!ac||!opts.sfx)return;const t=ac.currentTime;if(t-lastTick<.028)return;lastTick=t;const v=toneV[toneI++%6],f=330*Math.pow(2,[0,2,4,7,9][n%5]/12+Math.min(2,Math.floor(n/15)));sweep(v.o,f,f*1.5,.06,t);env(v.g,.13,.12,t);}
function sfxBoom(v=1){if(!ac||!opts.sfx)return;const t=ac.currentTime;sweep(boomV.t.o,150,28,.8,t);env(boomV.t.g,.7*v,.9,t);sweep(boomV.n.fl,2400,80,1,t);env(boomV.n.g,.7*v,1.1,t);}
function sfxChime(k){if(!ac||!opts.sfx)return;const t=ac.currentTime;for(let i=0;i<4;i++){const v=toneV[toneI++%6],f=(k?392:523)*[1,1.26,1.5,2][i];v.o.frequency.setValueAtTime(f,t+i*.07);env(v.g,.18,.35,t+i*.07);}}
const BASS=[55,55,65.4,49],ARP=[0,7,12,15,19,15,12,7];
function music(){if(!ac||!opts.bgm||ac.state!=='running')return;const hot=G.fever>0,step=hot?.11:.135;if(nextBeat<ac.currentTime-.3)nextBeat=ac.currentTime+.05;while(nextBeat<ac.currentTime+.12){const t=nextBeat,s=beat%16,root=BASS[(beat>>5)%4];if(s%4===0){sweep(bgm.kick.o,140,40,.12,t);env(bgm.kick.g,.42,.17,t);}if(s%2===0){bgm.bass.o.frequency.setValueAtTime(root*(s%8===6?2:1),t);env(bgm.bass.g,.075,.2,t);}if(hot||G.mode!=='title'||s%2===0){bgm.arp.o.frequency.setValueAtTime(root*4*Math.pow(2,ARP[beat%8]/12)*(hot?2:1),t);env(bgm.arp.g,hot?.05:.022,.09,t);}if(s%2===1)env(bgm.hat.g,hot?.12:.05,.05,t);beat++;nextBeat+=step;}}
