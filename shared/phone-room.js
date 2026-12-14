
import {newGame,roll,move} from './ludo.js';
import {newCards,cardsAct,cardsView} from './cards.js';
import {new101,act101,view101} from './okey101.js';
import {newVampire,vampireAct,vampireView} from './vampire.js';
export function makeRoom(code,kind,id,name,randomInt,options={}){
 if(!['ludo','vampire','cards','101'].includes(kind))throw Error('Oyun bulunamadı.');
 const clean=n=>{if(typeof n!=='string'||!n.trim())throw Error('Oyuncu adı gerekli.');return n.trim().slice(0,24)};
 const r={code,kind,host:id,players:[{id,name:clean(name),ready:false}],game:null};
 const min=kind==='vampire'?5:kind==='101'?4:2,max=kind==='vampire'?12:4;
 function add(id,name){if(r.game||r.players.length>=max)throw Error('Masa dolu veya oyun başladı.');if(r.players.some(p=>p.id===id))throw Error('Zaten masadasın.');r.players.push({id,name:clean(name),ready:false})}
 function remove(id){if(id===r.host)return;r.players=r.players.filter(p=>p.id!==id);if(r.game){r.game=null;r.players.forEach(p=>p.ready=false)}}
 function act(id,m){const i=r.players.findIndex(p=>p.id===id);if(i<0)throw Error('Masaya katılmalısın.');const host=id===r.host;
  if(m.type==='ready'&&!r.game)r.players[i].ready=!r.players[i].ready;
  else if(m.type==='start'&&host&&!r.game){if(r.players.length<min||!r.players.every(p=>p.ready))throw Error('Yeterli oyuncu ve herkesin hazır olması gerekli.');r.game=kind==='vampire'?newVampire(r.players.length,randomInt):kind==='cards'?newCards(r.players.length,randomInt,options):kind==='101'?new101(randomInt,options):newGame(r.players.length)}
  else if(m.type==='reset'&&host){r.game=null;r.players.forEach(p=>p.ready=false)}
  else if(kind==='vampire'&&r.game)vampireAct(r.game,i,m,host);
  else if(kind==='cards'&&r.game)cardsAct(r.game,i,m,randomInt);
  else if(kind==='101'&&r.game){if(m.type==='next-101'&&!host)throw Error('Yalnızca masa sahibi.');act101(r.game,i,m,randomInt)}
  else if(kind==='ludo'&&r.game&&m.type==='roll')roll(r.game,i,randomInt(1,7));
  else if(kind==='ludo'&&r.game&&m.type==='move')move(r.game,i,m.index);
  else throw Error('Geçersiz işlem.');
 }
 function view(id){const i=r.players.findIndex(p=>p.id===id);if(i<0)throw Error('Oyuncu bulunamadı.');return {type:'room',you:id,room:{code:r.code,kind:r.kind,host:r.host,players:r.players.map(p=>({...p})),game:r.game?(kind==='vampire'?vampireView(r.game,i):kind==='cards'?cardsView(r.game,i):kind==='101'?view101(r.game,i):JSON.parse(JSON.stringify(r.game))):null}}}
 return {add,remove,act,view,ids:()=>r.players.map(p=>p.id)};
}
