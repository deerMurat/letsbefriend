
export const COLORS=['#1977bc','#e8c323','#21954d','#c82630'];
export const COLOR_NAMES=['Mavi','Sarı','Yeşil','Kırmızı'];
export const TRACK=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[7,4],[8,4],[9,4],[10,4],[10,5],[10,6],[9,6],[8,6],[7,6],[6,6],[6,7],[6,8],[6,9],[6,10],[5,10],[4,10],[4,9],[4,8],[4,7],[4,6],[3,6],[2,6],[1,6],[0,6],[0,5]];
export const TRACK_LENGTH=40, HOME_START=40, LAST=43;
export const LANES=Array.from({length:4},(_,c)=>Array.from({length:4},(_,i)=>[[i+1,5],[5,i+1],[9-i,5],[5,9-i]][c]));
export const YARDS=[[1.1,1.1],[8.1,1.1],[8.1,8.1],[1.1,8.1]];
export function cell(c,p,i=0){if(p<0){const [x,y]=YARDS[c];return [x+(i%2)*.8,y+Math.floor(i/2)*.8]}return p>=HOME_START?LANES[c][p-HOME_START]:TRACK[(c*10+p)%TRACK_LENGTH]}
export function newGame(n){if(!Number.isInteger(n)||n<2||n>4)throw Error('2–4 oyuncu gerekli.');return {pawns:Array.from({length:n},()=>[-1,-1,-1,-1]),turn:0,dice:null,lastRoll:null,rollCount:0,winner:null,log:'Zar at ve oyuna başla.'}}
export function homeCount(g,c){return g.pawns[c].filter(p=>p>=HOME_START).length}
export function legal(g){
 if(g.winner!==null||g.dice===null)return [];
 const row=g.pawns[g.turn];
 return row.flatMap((p,i)=>{
  if(p<0)return g.dice===6?[i]:[];
  const next=p+g.dice;
  if(next>LAST)return [];
  if(next>=HOME_START&&row.some((q,j)=>j!==i&&q>=HOME_START&&q>p&&q<=next))return [];
  return [i];
 });
}
function advance(g,bonus){if(!bonus)g.turn=(g.turn+1)%g.pawns.length;g.dice=null}
export function roll(g,actor,d){if(g.winner!==null||actor!==g.turn||g.dice!==null)throw Error('Şu anda zar atamazsın.');if(!Number.isInteger(d)||d<1||d>6)throw Error('Geçersiz zar.');g.dice=d;g.lastRoll=d;g.rollCount++;g.log='Zar: '+d;if(!legal(g).length){g.log+=' · Uygun hamle yok.';advance(g,d===6)}}
function captures(g,actor,next){
 if(next<0||next>=HOME_START)return [];
 const spot=(actor*10+next)%TRACK_LENGTH;if(spot%10===0)return [];
 const out=[];g.pawns.forEach((row,c)=>{if(c!==actor)row.forEach((q,j)=>{if(q>=0&&q<HOME_START&&(c*10+q)%TRACK_LENGTH===spot)out.push([c,j])})});return out;
}
export function move(g,actor,i){if(actor!==g.turn||!legal(g).includes(i))throw Error('Geçersiz hamle.');const d=g.dice,p=g.pawns[actor][i],next=p<0?0:p+d;const hit=captures(g,actor,next);g.pawns[actor][i]=next;for(const [c,j] of hit)g.pawns[c][j]=-1;
 if(homeCount(g,actor)===4){g.winner=actor;g.dice=null;g.log='Dört piyon da evinde!';return}
 g.log=hit.length?'Rakip piyon park alanına döndü.':next>=HOME_START?'Piyon ev yolunda.':p<0?'Piyon park alanından çıktı.':'Piyon ilerledi.';advance(g,d===6||hit.length>0);
}
export function botChoice(g,difficulty='normal',random=Math.random){
 const choices=legal(g);if(!choices.length)return null;
 if(difficulty==='easy')return choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];
 const c=g.turn,row=g.pawns[c];let best=-Infinity,pick=choices[0];
 for(const i of choices){
  const p=row[i],next=p<0?0:p+g.dice,spot=(c*10+next)%40;
  let score=(p<0?16:next-p)*1.3+next*.3+captures(g,c,next).length*65;
  if(next>=HOME_START)score+=p<HOME_START?90:12+next*1.2;
  if(next<HOME_START&&spot%10===0)score+=8;
  if(difficulty==='hard'&&next<HOME_START&&spot%10!==0){
   for(let j=0;j<g.pawns.length;j++)if(j!==c)for(const q of g.pawns[j])if(q>=0&&q<HOME_START){const dist=(spot-(j*10+q)%40+40)%40;if(dist>=1&&dist<=6&&q+dist<HOME_START)score-=11;}
   if(row.filter(q=>q<0).length>=3&&p<0)score+=12;
  }
  score+=random()*(difficulty==='hard'?0.5:4);
  if(score>best){best=score;pick=i}
 }
 return pick;
}
export function layout(pawns){
 const groups=new Map(),out=pawns.map(row=>row.map(()=>null));
 pawns.forEach((row,c)=>row.forEach((p,i)=>{const [x,z]=cell(c,p,i),key=x+','+z;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({c,i,x,z})}));
 for(const group of groups.values()){const n=group.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),step=n===1?0:Math.min(.44,.86/Math.max(cols,rows));group.forEach(({c,i,x,z},k)=>{const row=Math.floor(k/cols),count=Math.min(cols,n-row*cols);out[c][i]={x:x+(k%cols-(count-1)/2)*step,z:z+(row-(rows-1)/2)*step,scale:n===1?1:Math.min(.76,step/.63)}})}
 return out;
}
