
export const COLORS=['red','yellow','blue','black'];
export const COLOR_NAMES={red:'Kırmızı',yellow:'Sarı',blue:'Mavi',black:'Siyah'};
export function tiles(){let id=0;const a=[];for(const color of COLORS)for(let n=1;n<=13;n++)for(let copy=0;copy<2;copy++)a.push({id:id++,color,n});for(let i=0;i<2;i++)a.push({id:id++,color:'fake',n:0});return a}
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=rng(0,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export const isOkey=(t,o)=>t.color===o.color&&t.n===o.n;
export const natural=(t,o)=>t.color==='fake'?{color:o.color,n:o.n}:t;
export function tileValue(t,o){return isOkey(t,o)?101:natural(t,o).n}
export function meldInfo(list,o,mode='series'){
 if(!Array.isArray(list)||new Set(list.map(t=>t.id)).size!==list.length)return null;
 const n=list.length,j=list.filter(t=>isOkey(t,o)).length,real=list.filter(t=>!isOkey(t,o)).map(t=>natural(t,o));
 if(!real.length)return null;
 if(mode==='pairs')return n===2&&real.every(t=>t.color===real[0].color&&t.n===real[0].n)?{kind:'pair',score:real[0].n*2,slots:Array.from({length:2},()=>({color:real[0].color,n:real[0].n}))}:null;
 if(n<3||n>13)return null;
 let best=null;
 if(n<=4&&real.every(t=>t.n===real[0].n)&&new Set(real.map(t=>t.color)).size===real.length){
 const missing=COLORS.filter(c=>!real.some(t=>t.color===c));best={kind:'set',score:real[0].n*n,slots:[...real.map(t=>({color:t.color,n:t.n})),...missing.slice(0,j).map(color=>({color,n:real[0].n}))]};
 }
 if(real.every(t=>t.color===real[0].color)&&new Set(real.map(t=>t.n)).size===real.length){
 for(let start=1;start+n-1<=13;start++){if(!real.every(t=>t.n>=start&&t.n<start+n))continue;const score=n*(2*start+n-1)/2;
 if(!best||score>best.score)best={kind:'run',score,slots:Array.from({length:n},(_,i)=>({color:real[0].color,n:start+i}))};
 }}
 return best;
}
export function ordered(list,o,info){const used=new Set();return info.slots.map(slot=>{const t=list.find(t=>!used.has(t.id)&&!isOkey(t,o)&&natural(t,o).color===slot.color&&natural(t,o).n===slot.n)||list.find(t=>!used.has(t.id)&&isOkey(t,o));used.add(t.id);return t})}
function candidates(hand,o,mode){
 const jokers=hand.filter(t=>isOkey(t,o)),naturalTiles=hand.filter(t=>!isOkey(t,o)),map=new Map();
 for(const t of naturalTiles){const v=natural(t,o),key=v.color+v.n;if(!map.has(key))map.set(key,[]);map.get(key).push(t)}
 const out=[],seen=new Set();
 function add(slots){for(let copy=0;copy<2;copy++){
 const used=new Set(),arr=[];let ji=0;
 for(const [c,n] of slots){const a=map.get(c+n)||[],t=a[copy]&&!used.has(a[copy].id)?a[copy]:a.find(t=>!used.has(t.id));const pick=t||jokers[ji++];if(!pick||used.has(pick.id))break;used.add(pick.id);arr.push(pick)}
 if(arr.length!==slots.length)continue;const info=meldInfo(arr,o,mode),key=arr.map(t=>t.id).sort((a,b)=>a-b).join(',');if(info&&!seen.has(key)){seen.add(key);out.push({ids:ordered(arr,o,info).map(t=>t.id),score:info.score,j:ji})}
 }}
 if(mode==='pairs'){for(const c of COLORS)for(let n=1;n<=13;n++)add([[c,n],[c,n]])}
 else {for(const c of COLORS)for(let start=1;start<=11;start++)for(let len=3;start+len<=14;len++)add(Array.from({length:len},(_,i)=>[c,start+i]));for(let n=1;n<=13;n++){for(let skip=0;skip<4;skip++)add(COLORS.filter((_,i)=>i!==skip).map(c=>[c,n]));add(COLORS.map(c=>[c,n]))}}
 return out;
}
export function suggestMelds(hand,o,mode='series',mustId=null){
 const all=candidates(hand,o,mode);let best={groups:[],score:0,count:0,weight:-Infinity};
 for(let pass=0;pass<6;pass++){
 const sorted=[...all].sort((a,b)=>{const w=x=>pass===0?x.score-x.j*4:pass===1?x.ids.length*18+x.score*.15-x.j*3:pass===2?x.score/x.ids.length-x.j*1.5:pass===3?x.score-x.j*20:pass===4?x.ids.length*10-x.j*12:x.score+x.ids.length*4;return (mustId!==null?Number(b.ids.includes(mustId))-Number(a.ids.includes(mustId)):0)||w(b)-w(a)});
 const used=new Set(),groups=[];let score=0;
 for(const c of sorted)if(c.ids.every(id=>!used.has(id))&&used.size+c.ids.length<hand.length){groups.push(c.ids);c.ids.forEach(id=>used.add(id));score+=c.score}
 const weight=(mustId!==null&&!used.has(mustId)?-10000:0)+(mode==='pairs'?groups.length*100:score>=101?1000+used.size*30+score:score);
 if(weight>best.weight)best={groups,score,count:used.size,weight};
 }
 return best;
}
function deal(g,rng){
 const a=shuffle(tiles(),rng),ix=a.findIndex(t=>t.color!=='fake'),indicator=a.splice(ix,1)[0];g.indicator=indicator;g.okey={color:indicator.color,n:indicator.n%13+1};
 g.hands=Array.from({length:4},()=>[]);for(let k=0;k<21;k++)for(let i=0;i<4;i++)g.hands[i].push(a.pop());
 g.turn=(g.round-1)%4;g.hands[g.turn].push(a.pop());g.stock=a;g.discards=[[],[],[],[]];g.melds=[];g.opened=[null,null,null,null];g.penalties=[0,0,0,0];g.phase='discard';g.side=null;g.winner=null;g.roundScores=null;g.done=false;g.event={type:'deal',actor:g.turn};g.seq++;
}
export function new101(rng,options={}){const g={round:1,rounds:[1,3,5,11].includes(options.rounds)?options.rounds:5,scores:[0,0,0,0],seq:0};deal(g,rng);return g}
function emit(g,type,extra={}){g.seq++;g.event={type,actor:g.turn,...extra}}
function finish(g,winner,okeyEnd=false){
 const mult=winner===null?1:(okeyEnd?2:1)*(g.opened[winner]==='pairs'?2:1);
 const scores=g.hands.map((h,i)=>g.penalties[i]+(i===winner?-101*mult:(!g.opened[i]?202:h.reduce((n,t)=>n+tileValue(t,g.okey),0)*(g.opened[i]==='pairs'?2:1))*mult));
 g.roundScores=scores;g.scores=g.scores.map((x,i)=>x+scores[i]);g.winner=winner;g.phase='end';g.done=g.round>=g.rounds;g.side=null;emit(g,'finish',{winner,okeyEnd,mult})
}
function own(g,i,ids){if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||!ids.every(Number.isInteger))throw Error('Geçersiz taş seçimi.');const a=ids.map(id=>g.hands[i].find(t=>t.id===id));if(a.some(t=>!t))throw Error('Taş elinde değil.');return a}
function remove(g,i,list){const ids=new Set(list.map(t=>t.id));g.hands[i]=g.hands[i].filter(t=>!ids.has(t.id));if(g.side&&ids.has(g.side.tile.id))g.side=null}
function open(g,i,groups,mode){
 if(!['series','pairs'].includes(mode)||!Array.isArray(groups)||!groups.length)throw Error('Geçerli per seç.');
 if(g.opened[i]==='pairs'&&mode!=='pairs')throw Error('Çift açtın; yeni seri açamazsın.');
 if(g.opened[i]==='series'&&mode==='pairs'&&!g.opened.includes('pairs'))throw Error('Masada çift açan olmalı.');
 const all=own(g,i,groups.flat());if(all.length>=g.hands[i].length)throw Error('Bitirmek için son taşı bırak.');
 const resolved=groups.map(ids=>{const list=own(g,i,ids),info=meldInfo(list,g.okey,mode);if(!info)throw Error('Geçersiz per.');return {tiles:ordered(list,g.okey,info),mode,owner:i,kind:info.kind}});
 if(!g.opened[i]){const score=resolved.reduce((n,m)=>n+meldInfo(m.tiles,g.okey,mode).score,0);if(mode==='pairs'?groups.length<5:score<101)throw Error(mode==='pairs'?'En az 5 çift gerekli.':'Açmak için en az 101 puan gerekli.');if(g.side&&!all.some(t=>t.id===g.side.tile.id))throw Error('Yandan aldığın taşı açılışta kullan.');g.opened[i]=mode}
 remove(g,i,all);g.melds.push(...resolved);emit(g,'open',{groups:resolved.length,count:all.length,mode});
}
export function canExtend(meld,t,o){if(meld.mode==='pairs')return false;const old=meldInfo(meld.tiles,o,'series'),now=meldInfo([...meld.tiles,t],o,'series');if(!old||!now||old.kind!==now.kind)return false;
 // Existing joker assignments must remain unchanged.
 return old.slots.every(slot=>now.slots.some(x=>x.color===slot.color&&x.n===slot.n));
}
export function act101(g,i,m,rng){
 if(m.type==='next-101'){if(g.phase!=='end'||g.done)throw Error('Yeni el açılamaz.');g.round++;deal(g,rng);return}
 if(i!==g.turn||g.phase==='end')throw Error('Sıra sende değil.');
 if(m.type==='draw-101'||m.type==='side-101'){
 if(g.phase!=='draw')throw Error('Önce taş at.');
 if(m.type==='draw-101'){if(!g.stock.length){finish(g,null);return}g.hands[i].push(g.stock.pop());emit(g,'draw')}
 else{const prev=(i+3)%4,t=g.discards[prev].pop();if(!t)throw Error('Yanda taş yok.');g.hands[i].push(t);g.side={tile:t,from:prev};emit(g,'side',{tile:t})}g.phase='discard';return;
 }
 if(g.phase!=='discard')throw Error('Önce taş çek.');
 if(m.type==='return-101'){if(!g.side)throw Error('Yandan alınan taş yok.');const side=g.side;g.side=null;g.hands[i]=g.hands[i].filter(t=>t.id!==side.tile.id);g.discards[side.from].push(side.tile);g.phase='draw';emit(g,'return');return}
 if(m.type==='open-101'){open(g,i,m.groups,m.mode);return}
 if(m.type==='extend-101'){
 if(!g.opened[i])throw Error('Önce elini aç.');const t=own(g,i,[m.id])[0],meld=g.melds[m.index];if(g.hands[i].length<=1||!meld||!canExtend(meld,t,g.okey))throw Error('Bu taş buraya işlenemez.');
 const list=[...meld.tiles,t];meld.tiles=ordered(list,g.okey,meldInfo(list,g.okey,meld.mode));remove(g,i,[t]);emit(g,'extend',{index:m.index,tile:t});return;
 }
 if(m.type==='discard-101'){
 const t=own(g,i,[m.id])[0];if(g.side)throw Error('Yandan aldığın taşı işle veya geri koy.');
 const final=g.hands[i].length===1&&!!g.opened[i];
 if(!final&&(isOkey(t,g.okey)||g.melds.some(x=>canExtend(x,t,g.okey))))g.penalties[i]+=101;
 remove(g,i,[t]);g.discards[i].push(t);
 if(final){finish(g,i,isOkey(t,g.okey));return}
 emit(g,'discard',{tile:t});g.turn=(i+1)%4;g.phase='draw';return;
 }
 throw Error('Geçersiz hamle.');
}
export function view101(g,i){return JSON.parse(JSON.stringify({hand:g.hands[i],counts:g.hands.map(h=>h.length),indicator:g.indicator,okey:g.okey,stock:g.stock.length,discards:g.discards.map(d=>d.at(-1)||null),melds:g.melds,opened:g.opened,penalties:g.penalties,turn:g.turn,phase:g.phase,side:g.side?{from:g.side.from,tile:g.side.tile}:null,winner:g.winner,round:g.round,rounds:g.rounds,scores:g.scores,roundScores:g.roundScores,done:g.done,event:g.event,seq:g.seq}))}
export function bot101(v,i,difficulty='normal',random=Math.random){
 if(v.phase==='draw'){
 const t=v.discards[(i+3)%4];if(t&&difficulty!=='easy'){
 if(v.opened[i]&&v.melds.some(m=>canExtend(m,t,v.okey)))return {type:'side-101'};
 if(!v.opened[i]){const h=[...v.hand,t],s=suggestMelds(h,v.okey,'series',t.id),p=suggestMelds(h,v.okey,'pairs',t.id);if(s.score>=101&&s.groups.flat().includes(t.id)||p.groups.length>=5&&p.groups.flat().includes(t.id))return {type:'side-101'}}
 }return {type:'draw-101'};
 }
 const h=v.hand,o=v.okey,mode=v.opened[i],required=v.side?.tile.id??null;
 if(!mode){const s=suggestMelds(h,o,'series',required),p=suggestMelds(h,o,'pairs',required);
 if(s.score>=101&&(required===null||s.groups.flat().includes(required)))return {type:'open-101',mode:'series',groups:s.groups};
 if(p.groups.length>=5&&(required===null||p.groups.flat().includes(required)))return {type:'open-101',mode:'pairs',groups:p.groups};
 }else if(h.length>1){
 for(let index=0;index<v.melds.length;index++)for(const t of h)if((required===null||required===t.id)&&canExtend(v.melds[index],t,o))return {type:'extend-101',index,id:t.id};
 const s=suggestMelds(h,o,mode,required);if(s.groups.length&&(required===null||s.groups.flat().includes(required)))return {type:'open-101',mode,groups:s.groups};
 }
 if(v.side)return {type:'return-101'};
 const s=suggestMelds(h,o,'series'),p=suggestMelds(h,o,'pairs'),keep=new Set([...s.groups.flat(),...p.groups.flat()]);
 const score=t=>{if(isOkey(t,o))return -1000;const a=natural(t,o),near=h.filter(x=>x.id!==t.id&&!isOkey(x,o)).map(x=>natural(x,o)).filter(x=>x.n===a.n||x.color===a.color&&Math.abs(x.n-a.n)<=2).length;return a.n*.35-near*4-(keep.has(t.id)?35:0)-(v.melds.some(m=>canExtend(m,t,o))?200:0)+random()*(difficulty==='easy'?15:2)};
 const ranked=h.map(t=>({t,s:score(t)})).sort((a,b)=>b.s-a.s);return {type:'discard-101',id:ranked[0].t.id};
}
