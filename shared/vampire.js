
export const ROLE_NAMES={vampire:'Vampir',villager:'Köylü',doctor:'Doktor',seer:'Kahin'};
export function newVampire(n,randomInt){
 if(!Number.isInteger(n)||n<5||n>12)throw Error('5–12 oyuncu gerekli.');
 const vampires=n<8?1:n<11?2:3;
 const roles=[...Array(vampires).fill('vampire'),'doctor','seer',...Array(n-vampires-2).fill('villager')];
 for(let i=roles.length-1;i>0;i--){const j=randomInt(0,i+1);[roles[i],roles[j]]=[roles[j],roles[i]]}
 return {roles,alive:Array(n).fill(true),phase:'reveal',round:1,confirmed:{},night:{},votes:{},insights:{},history:[],winner:null};
}
function live(g){return g.alive.flatMap((yes,i)=>yes?[i]:[])}
function majority(values){
 const counts=new Map();for(const v of values)counts.set(v,(counts.get(v)||0)+1);
 const ranked=[...counts].sort((a,b)=>b[1]-a[1]);
 return !ranked.length||ranked[0][1]===ranked[1]?.[1]?null:ranked[0][0];
}
function checkWinner(g){
 const living=live(g),v=living.filter(i=>g.roles[i]==='vampire').length;
 if(v===0)g.winner='villagers';else if(v>=living.length-v)g.winner='vampires';
 if(g.winner)g.phase='end';
}
function startNight(g){g.phase='night';g.night={};g.votes={}}
function nightActors(g){return live(g).filter(i=>g.roles[i]!=='villager')}
function nightTargets(g,i){
 if(g.roles[i]==='vampire')return live(g).filter(j=>g.roles[j]!=='vampire');
 if(g.roles[i]==='seer')return live(g).filter(j=>j!==i);
 if(g.roles[i]==='doctor')return live(g);
 return [];
}
function finishNight(g){
 const vampires=live(g).filter(i=>g.roles[i]==='vampire');
 const victim=majority(vampires.map(i=>g.night[i]));
 const doctor=live(g).find(i=>g.roles[i]==='doctor');
 const saved=doctor!==undefined&&g.night[doctor]===victim;
 const seer=live(g).find(i=>g.roles[i]==='seer');
 if(seer!==undefined){const target=g.night[seer];(g.insights[seer]??=[]).push({round:g.round,target,isVampire:g.roles[target]==='vampire'})}
 const eliminated=victim!==null&&!saved?victim:null;
 if(eliminated!==null)g.alive[eliminated]=false;
 g.history.push({round:g.round,phase:'night',eliminated});g.night={};g.phase='discussion';checkWinner(g);
}
export function vampireAct(g,i,action,isHost=false){
 if(!Number.isInteger(i)||i<0||i>=g.roles.length||g.winner)throw Error('Geçersiz işlem.');
 if(action.type==='confirm-role'&&g.phase==='reveal'){
  if(g.confirmed[i])throw Error('Rol zaten onaylandı.');g.confirmed[i]=true;
  if(Object.keys(g.confirmed).length===g.roles.length)startNight(g);return;
 }
 if(action.type==='open-vote'&&g.phase==='discussion'&&isHost){g.phase='vote';g.votes={};return}
 if(!g.alive[i])throw Error('Elenen oyuncular hamle yapamaz.');
 if(action.type==='night-action'&&g.phase==='night'){
  if(Object.hasOwn(g.night,i)||!nightTargets(g,i).includes(action.target))throw Error('Geçersiz gece seçimi.');
  g.night[i]=action.target;if(nightActors(g).every(j=>Object.hasOwn(g.night,j)))finishNight(g);return;
 }
 if(action.type==='vote'&&g.phase==='vote'){
  if(Object.hasOwn(g.votes,i)||!live(g).includes(action.target)||action.target===i)throw Error('Geçersiz oy.');
  g.votes[i]=action.target;
  if(live(g).every(j=>Object.hasOwn(g.votes,j))){
   const eliminated=majority(Object.values(g.votes));if(eliminated!==null)g.alive[eliminated]=false;
   g.history.push({round:g.round,phase:'vote',eliminated});g.votes={};checkWinner(g);
   if(!g.winner){g.round++;startNight(g)}
  }return;
 }
 throw Error('Bu aşamada bu işlem yapılamaz.');
}
/** Only this explicit per-player projection may cross the network. */
export function vampireView(g,i){
 const role=g.roles[i],alive=g.alive[i],ended=g.phase==='end';
 return {phase:g.phase,round:g.round,alive:[...g.alive],winner:g.winner,history:g.history.map(e=>({...e})),role,
 allies:role==='vampire'?g.roles.flatMap((r,j)=>r==='vampire'&&j!==i?[j]:[]):[],
 insights:(g.insights[i]||[]).map(e=>({...e})),
 confirmed:!!g.confirmed[i],confirmCount:g.phase==='reveal'?Object.keys(g.confirmed).length:null,
 submitted:g.phase==='night'?Object.hasOwn(g.night,i):g.phase==='vote'?Object.hasOwn(g.votes,i):false,
 targets:alive&&g.phase==='night'&&!Object.hasOwn(g.night,i)?nightTargets(g,i):alive&&g.phase==='vote'&&!Object.hasOwn(g.votes,i)?live(g).filter(j=>j!==i):[],
 ...(ended?{roles:[...g.roles]}:{})
 };
}
