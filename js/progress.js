'use strict';
const DAY=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
const PREV=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
const SKINS=[['청뢰 기본',0,'free',0],['벚꽃',0xff8fc8,'coin',800],['황금',0xffc93c,'coin',1500],['에메랄드',0x3dffa0,'coin',2500],['홍염',0xff5a36,'lv',8],['보랏빛',0xb26bff,'lv',15],['백색 섬광',0xeaf6ff,'star',9],['심연',0x3a62ff,'star',18],['무지개',1,'star',27],['오로라',2,'chest',0],['노을',0xff8a3c,'chest',0],['민트',0x7dffe8,'chest',0]];
const CORES=[['콧방울',()=>mdl('c0'),'free',0],['뾰족 콧방울',()=>mdl('c1'),'coin',1200],['각진 콧방울',()=>mdl('c2'),'lv',10],['세모 콧방울',()=>mdl('c3'),'star',12],['꼬인 콧방울',()=>mdl('c4'),'chest',0],['왕 콧방울',()=>mdl('c5'),'chest',0]];
const MPOOL=[['kill','💀','모기 처치',[300,600,1000]],['chain','⛓','연쇄 달성',[30,50,80]],['wave','🌊','웨이브 돌파',[8,12,18]],['boss','👑','보스 처치',[1,2,3]],['fever','🔥','피버 발동',[3,5,8]],['skill','🌀','스킬 사용',[5,10,15]],['giga','⚡','전기 파리채',[5,10,20]],['gold','💰','금니 모기 처치',[10,20,35]]];
const CALLS=[[15,'찰싹!','#68e8ff'],[30,'한 놈 더!','#c38bff'],[60,'단체 퇴장!','#ff6fd8'],[100,'오늘은 꿀잠!','#ffe066'],[180,'모기 멸종!','#ff5d8f']];
const need=lv=>60+lv*40;
const RANK=['하품하는 강아지','귀 쫑긋 강아지','파리채 견습생','전기 파리채 달인','모기의 천적'];
const XS={tap:0,playT:0,goldT:20,mk:0,mkT:0,mkI:-1,boss:null,cineT:0,party:0,partyT:0,runChain:0,runXp:0,runCoin:0,runLv:0,numSkip:0,gigaShown:-1,fever:false,tip:0,waveT:0,spin:0};
function fixProfile(){PRO.xp=PRO.xp||0;PRO.lv=PRO.lv||1;PRO.streak=PRO.streak||0;PRO.day=PRO.day||'';PRO.chests=PRO.chests||0;PRO.opened=PRO.opened||0;PRO.skins=PRO.skins||{0:1};PRO.cores=PRO.cores||{0:1};PRO.skin=PRO.skin||0;PRO.core=PRO.core||0;PRO.stars=PRO.stars||{};PRO.storm=PRO.storm||0;PRO.stormMax=PRO.stormMax||0;PRO.tips=PRO.tips||{};
const d=DAY();if(!PRO.mis||PRO.mis.day!==d){let q=daySeed();const list=[],used={};while(list.length<3){q=(q*73+29)%9973;const i=q%MPOOL.length;if(used[i])continue;used[i]=1;list.push({i,need:MPOOL[i][3][q%3],v:0,got:0});}PRO.mis={day:d,list,bonus:0};}}
const starSum=()=>{let n=0;for(const k in PRO.stars){const m=PRO.stars[k];n+=(m&1)+(m>>1&1)+(m>>2&1);}return n;};
function applyLook(){const i=G.slot>=0?PRO.core:0;if(XS.core===i)return;XS.core=i;const old=gem.geometry;gem.geometry=CORES[i][1]();old.dispose();}
function tint(c,n){const i=G.slot>=0?PRO.skin:0;if(!i)return c;const v=SKINS[i][1];if(v===1)c.setHSL((n*.031+simT*.35)%1,1,.6);else if(v===2)c.setHSL(.42+Math.sin(n*.2+simT*2)*.18,.9,.6);else c.setHex(v).lerp(white,Math.min(.3,n*.004));return c;}
