
export const COLORS=['#df6a63','#f0bd49','#55aa80','#6b9fe3'];
export const TRACK=[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
export const LANES=Array.from({length:4},(_,c)=>Array.from({length:6},(_,i)=>[[i+1,7],[7,i+1],[13-i,7],[7,13-i]][c]));
export const YARDS=[[1.75,1.75],[10.75,1.75],[10.75,10.75],[1.75,10.75]];
export function cell(c,p,i=0){if(p<0){const [x,y]=YARDS[c];return [x+(i%2)*1.5,y+Math.floor(i/2)*1.5]}return p>=51?LANES[c][p-51]:TRACK[(c*13+p)%52]}
export function newGame(n){if(!Number.isInteger(n)||n<2||n>4)throw Error('2–4 oyuncu gerekli.');return {pawns:Array.from({length:n},()=>[-1,-1,-1,-1]),turn:0,dice:null,lastRoll:null,rollCount:0,winner:null,log:'Zar at ve oyuna başla.'}}
export function legal(g){if(g.winner!==null||g.dice===null)return [];return g.pawns[g.turn].flatMap((p,i)=>(p<0?g.dice===6:p<56&&p+g.dice<=56)?[i]:[])}
function advance(g,bonus){if(!bonus)g.turn=(g.turn+1)%g.pawns.length;g.dice=null}
export function roll(g,actor,d){if(g.winner!==null||actor!==g.turn||g.dice!==null)throw Error('Şu anda zar atamazsın.');if(!Number.isInteger(d)||d<1||d>6)throw Error('Geçersiz zar.');g.dice=d;g.lastRoll=d;g.rollCount++;g.log='Zar: '+d;if(!legal(g).length){g.log+=' · Uygun hamle yok.';advance(g,d===6)}}
export function move(g,actor,i){if(actor!==g.turn||!legal(g).includes(i))throw Error('Geçersiz hamle.');const d=g.dice,p=g.pawns[actor][i],next=p<0?0:p+d;g.pawns[actor][i]=next;let captured=false;
if(next<51){const spot=(actor*13+next)%52;if(spot%13!==0)g.pawns.forEach((row,c)=>{if(c!==actor)row.forEach((q,j)=>{if(q>=0&&q<51&&(c*13+q)%52===spot){row[j]=-1;captured=true}})})}
if(g.pawns[actor].every(q=>q===56)){g.winner=actor;g.dice=null;g.log='Kazanan belli oldu!';return}
g.log=captured?'Rakip piyon başlangıca döndü.':next===56?'Piyon hedefine ulaştı.':'Piyon ilerledi.';advance(g,d===6||captured)}

/** Shared visual layout. Pawns that share a square remain individually selectable. */
export function layout(pawns){
 const groups=new Map(),out=pawns.map(row=>row.map(()=>null));
 pawns.forEach((row,c)=>row.forEach((p,i)=>{
  const [x,z]=cell(c,p,i),key=x+','+z;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({c,i,x,z});
 }));
 for(const group of groups.values()){
  const n=group.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),step=n===1?0:Math.min(.44,.86/Math.max(cols,rows));
  group.forEach(({c,i,x,z},k)=>{
   const row=Math.floor(k/cols),count=Math.min(cols,n-row*cols);
   out[c][i]={x:x+(k%cols-(count-1)/2)*step,z:z+(row-(rows-1)/2)*step,scale:n===1?1:Math.min(.76,step/.63)};
  });
 }
 return out;
}
