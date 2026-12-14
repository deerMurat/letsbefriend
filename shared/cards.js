
export const COLORS=['red','yellow','green','blue'];
export const COLOR_NAMES={red:'Kırmızı',yellow:'Sarı',green:'Yeşil',blue:'Mavi',wild:'Renk seç'};
export const ACTIONS=['skip','reverse','draw2','wild','draw4'];
export const LABELS={skip:'PAS',reverse:'TERS',draw2:'+2',wild:'RENK',draw4:'+4'};
export const UNO_GRACE_MS=1800;
const EFFECT_MS={skip:1200,reverse:1400,draw2:1450,draw4:1750,wild:1550};
export function cardEffectDuration(e){
 if(e.type==='deal')return 1450;if(e.type==='draw')return Math.min(1650,760+(e.count||1)*110);
 if(e.type==='uno')return 1050;if(e.type==='uno-penalty')return 1200;
 if(e.type==='play')return e.winner!==null&&e.winner!==undefined?2600:(EFFECT_MS[e.card.value]?EFFECT_MS[e.card.value]+Math.min(5,e.combo||1)*145:900);
 return 400;
}
const special=c=>ACTIONS.includes(c.value);
const drawValue=c=>c.value==='draw2'?2:c.value==='draw4'?4:0;
export function deck(){
 let id=0;const cards=[],add=(color,value)=>cards.push({id:id++,color,value});
 for(const color of COLORS){add(color,'0');for(const v of [...Array.from({length:9},(_,i)=>String(i+1)),'skip','reverse','draw2']){add(color,v);add(color,v)}}
 for(let i=0;i<4;i++){add('wild','wild');add('wild','draw4')}return cards;
}
export function shuffle(cards,rng){for(let i=cards.length-1;i>0;i--){const j=rng(0,i+1);[cards[i],cards[j]]=[cards[j],cards[i]]}return cards}
const next=(g,i=g.turn,steps=1)=>(i+g.direction*steps+g.hands.length*steps)%g.hands.length;
function take(g,i,n,rng){let count=0;while(count<n){if(!g.deck.length){if(g.discard.length<=1)break;const top=g.discard.pop();g.deck=shuffle(g.discard,rng);g.discard=[top]}g.hands[i].push(g.deck.pop());count++}return count}
export function newCards(n,rng,options={}){
 if(!Number.isInteger(n)||n<2||n>4)throw Error('2–4 oyuncu gerekli.');
 const g={hands:Array.from({length:n},()=>[]),deck:shuffle(deck(),rng),discard:[],turn:0,direction:1,color:null,pending:0,drawn:null,combo:0,unoPending:null,unoUntil:0,unoAnimationUntil:0,winner:null,seq:0,event:{type:'deal'},stack:options.stack!==false};
 for(let k=0;k<7;k++)for(let i=0;i<n;i++)take(g,i,1,rng);
 const i=g.deck.findIndex(c=>!special(c)),top=g.deck.splice(i,1)[0];g.discard.push(top);g.color=top.color;return g;
}
export function legalCards(g,i=g.turn){
 if(g.winner!==null||i!==g.turn)return [];
 const hand=g.hands[i],top=g.discard.at(-1);
 return hand.filter(c=>{
  if(g.pending)return g.stack&&drawValue(c)>0&&(c.value==='draw4'||c.color===g.color||top.value==='draw2');
  if(g.drawn!==null&&g.drawn!==c.id)return false;
  if(c.value==='draw4')return !hand.some(x=>x.color===g.color);
  return c.color==='wild'||c.color===g.color||c.value===top.value;
 }).map(c=>c.id);
}
function publish(g,event){g.seq++;g.event=event}
function settleUno(g,rng){if(g.unoPending===null)return null;const p=g.unoPending;g.unoPending=null;g.unoUntil=0;g.unoAnimationUntil=0;return {player:p,count:take(g,p,2,rng)}}
export function cardsAct(g,i,m,rng,now=Date.now()){
 if(g.winner!==null||!Number.isInteger(i)||i<0||i>=g.hands.length)throw Error('Oyun bitti veya geçersiz oyuncu.');
 if(m.type==='uno'){
  if(g.unoPending!==i||now>=g.unoUntil)throw Error('UNO süresi sona erdi.');g.unoPending=null;g.unoUntil=0;g.unoAnimationUntil=0;publish(g,{type:'uno',actor:i});return;
 }
 if(m.type==='expire-uno'){
  if(g.unoPending===null||m.deadline!==g.unoUntil||now<g.unoUntil)return false;
  const penalty=settleUno(g,rng);publish(g,{type:'uno-penalty',actor:penalty.player,count:penalty.count,penalty});return true;
 }
 if(i!==g.turn)throw Error('Sıra sende değil.');
 if(g.unoPending!==null&&now<g.unoUntil)throw Error('UNO söyleme süresi devam ediyor.');
 if(m.type==='play-card'){
  if(!Number.isInteger(m.id)||!legalCards(g,i).includes(m.id))throw Error('Bu kart oynanamaz.');
  const card=g.hands[i].find(c=>c.id===m.id);if(card.color==='wild'&&!COLORS.includes(m.color))throw Error('Bir renk seç.');
  const penalty=settleUno(g,rng);
  g.hands[i].splice(g.hands[i].findIndex(c=>c.id===card.id),1);g.discard.push(card);g.color=card.color==='wild'?m.color:card.color;g.drawn=null;
  g.combo=special(card)?g.combo+1:0;let target=next(g),amount=drawValue(card),drawn=0;
  if(card.value==='reverse'){g.direction*=-1;target=next(g,i,g.hands.length===2?2:1)}
  if(card.value==='skip')target=next(g,i,2);
  if(amount){g.pending+=amount;if(!g.stack||g.hands[i].length===0){drawn=take(g,target,g.pending,rng);g.pending=0;target=next(g,target)}}
  if(g.hands[i].length===0){g.winner=i;g.unoPending=null;g.unoUntil=0;g.unoAnimationUntil=0}
  else if(g.hands[i].length===1)g.unoPending=i;
  g.turn=target;
  publish(g,{type:'play',actor:i,card:{...card},color:g.color,combo:g.combo,pending:g.pending,drawn,drawTarget:amount?next(g,i):null,penalty,uno:false,winner:g.winner});if(g.unoPending===i){g.unoAnimationUntil=now+cardEffectDuration(g.event);g.unoUntil=g.unoAnimationUntil+UNO_GRACE_MS+250}return;
 }
 if(m.type==='draw-card'){
  if(g.drawn!==null)throw Error('Önce çektiğin kartı oyna veya pas geç.');
  const penalty=settleUno(g,rng),amount=g.pending||1,count=take(g,i,amount,rng);
  if(g.pending){g.pending=0;g.combo=0;g.turn=next(g)}
  else if(count){g.drawn=g.hands[i].at(-1).id;if(!legalCards(g,i).includes(g.drawn)){g.drawn=null;g.turn=next(g);g.combo=0}}
  else{g.turn=next(g);g.combo=0}
  publish(g,{type:'draw',actor:i,count,penalty,pending:0});return;
 }
 if(m.type==='pass-card'){
  if(g.drawn===null)throw Error('Önce kart çekmelisin.');const penalty=settleUno(g,rng);g.drawn=null;g.turn=next(g);g.combo=0;publish(g,{type:'pass',actor:i,penalty});return;
 }
 throw Error('Geçersiz kart hamlesi.');
}
export function cardsView(g,i,now=Date.now()){
 return {hand:g.hands[i].map(c=>({...c})),counts:g.hands.map(h=>h.length),deckCount:g.deck.length,top:{...g.discard.at(-1)},turn:g.turn,direction:g.direction,color:g.color,pending:g.pending,drawn:g.turn===i?g.drawn:null,legal:legalCards(g,i),combo:g.combo,unoPending:g.unoPending,unoDeadline:g.unoUntil,unoRemaining:Math.max(0,g.unoUntil-now),unoAnimationRemaining:Math.max(0,g.unoAnimationUntil-now),winner:g.winner,seq:g.seq,event:JSON.parse(JSON.stringify(g.event)),stack:g.stack};
}
export function cardBot(g,i,difficulty='normal',random=Math.random){
 if(g.unoPending===i)return {type:'uno'};
 const v=cardsView(g,i),choices=v.hand.filter(c=>v.legal.includes(c.id));
 if(!choices.length)return {type:v.drawn!==null?'pass-card':'draw-card'};
 const counts=Object.fromEntries(COLORS.map(c=>[c,v.hand.filter(x=>x.color===c).length]));
 let color=COLORS.slice().sort((a,b)=>counts[b]-counts[a])[0];
 if(difficulty==='easy')color=COLORS[Math.floor(random()*4)];
 const danger=v.counts[(i+v.direction+v.counts.length)%v.counts.length]<=2;
 const ranked=choices.map(c=>({c,score:difficulty==='easy'?random():((c.color==='wild'?-10:counts[c.color]*2)+(special(c)?(danger?20:4):0)+(drawValue(c)?(v.pending?20:0):0)+(difficulty==='hard'&&danger&&c.value==='reverse'?9:0)+random()*3)})).sort((a,b)=>b.score-a.score);
 const c=ranked[0].c;return {type:'play-card',id:c.id,color:c.color==='wild'?color:undefined,uno:false};
}
