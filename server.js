
import http from 'node:http';
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {networkInterfaces} from 'node:os';
import {randomInt,randomUUID} from 'node:crypto';
import {WebSocketServer,WebSocket} from 'ws';
import {newGame,roll,move} from './shared/ludo.js';
import {newCards,cardsAct,cardsView} from './shared/cards.js';
import {new101,act101,view101} from './shared/okey101.js';
import {newVampire,vampireAct,vampireView} from './shared/vampire.js';
const root=new URL('./',import.meta.url),port=Number(process.env.PORT||3000);
const routes=new Map([['/','public/index.html'],['/style.css','public/style.css'],['/app.js','public/app.js'],['/cards-table.js','public/cards-table.js'],['/okey101-table.js','public/okey101-table.js'],['/shared/okey101.js','shared/okey101.js'],['/shared/cards.js','shared/cards.js'],['/village.js','public/village.js'],['/shared/vampire.js','shared/vampire.js'],['/shared/ludo.js','shared/ludo.js'],['/three.js','node_modules/three/build/three.module.js'],['/three.core.js','node_modules/three/build/three.core.js']]);
const addresses=()=>Object.values(networkInterfaces()).flat().filter(n=>n&&n.family==='IPv4'&&!n.internal).map(n=>'http://'+n.address+':'+port);
const server=http.createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;if(path==='/network'){res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify(addresses()))}const file=routes.get(path);if(!file){res.writeHead(404);return res.end('Not found')}const body=await readFile(new URL(file,root));res.writeHead(200,{'content-type':({html:'text/html',css:'text/css',js:'text/javascript'})[file.split('.').pop()]+'; charset=utf-8','cache-control':'no-cache'});res.end(body)}catch{res.writeHead(500);res.end('Dosya okunamadı.')}});
const wss=new WebSocketServer({server,maxPayload:4096}),rooms=new Map();
const send=(ws,data)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data))};
function publish(r){for(const [i,p] of r.players.entries())send(p.ws,{type:'room',you:p.id,room:{code:r.code,kind:r.kind,host:r.host,players:r.players.map(({id,name,ready})=>({id,name,ready})),game:r.game?(r.kind==='vampire'?vampireView(r.game,i):r.kind==='cards'?cardsView(r.game,i):r.kind==='101'?view101(r.game,i):r.game):null}})}
function leave(ws){const r=rooms.get(ws.code);ws.code=null;if(!r)return;r.players=r.players.filter(p=>p.ws!==ws);if(!r.players.length){rooms.delete(r.code);return}if(!r.players.some(p=>p.id===r.host))r.host=r.players[0].id;if(r.game){r.game=null;r.players.forEach(p=>{p.ready=false;send(p.ws,{type:'notice',message:'Bir oyuncu ayrıldı; oyun bekleme odasına döndü.'})})}publish(r)}
wss.on('connection',ws=>{ws.id=randomUUID();ws.on('message',raw=>{try{const m=JSON.parse(raw.toString());if(!m||typeof m!=='object')throw Error('Geçersiz istek.');
if(m.type==='create'||m.type==='join'){if(ws.code)throw Error('Önce masadan ayrıl.');const name=typeof m.name==='string'?m.name.trim().slice(0,24):'';if(!name)throw Error('Oyuncu adı gerekli.');let r;if(m.type==='create'){let code;do{code=randomInt(100000,1000000).toString()}while(rooms.has(code));if(!['ludo','vampire','cards','101'].includes(m.kind??'ludo'))throw Error('Bilinmeyen oyun.');r={code,kind:m.kind??'ludo',host:ws.id,players:[],game:null,stack:m.stack!==false,rounds:Number(m.rounds)};rooms.set(code,r)}else{r=rooms.get(String(m.code));if(!r)throw Error('Masa bulunamadı.');if(r.game||r.players.length>=(r.kind==='vampire'?12:4))throw Error('Masa dolu veya oyun başladı.')}ws.code=r.code;r.players.push({id:ws.id,name,ready:false,ws});publish(r);return}
if(m.type==='leave'){leave(ws);send(ws,{type:'left'});return}const r=rooms.get(ws.code);if(!r)throw Error('Masaya katılmalısın.');const i=r.players.findIndex(p=>p.ws===ws);
if(m.type==='ready'&&!r.game)r.players[i].ready=!r.players[i].ready;
else if(m.type==='start'){if(r.host!==ws.id||r.game||r.players.length<(r.kind==='vampire'?5:r.kind==='101'?4:2)||!r.players.every(p=>p.ready))throw Error('Yeterli oyuncu ve herkesin hazır olması gerekli.');r.game=r.kind==='vampire'?newVampire(r.players.length,randomInt):r.kind==='cards'?newCards(r.players.length,randomInt,{stack:r.stack}):r.kind==='101'?new101(randomInt,{rounds:r.rounds}):newGame(r.players.length)}
else if(m.type==='reset'){if(r.host!==ws.id)throw Error('Yalnızca ev sahibi.');r.game=null;r.players.forEach(p=>p.ready=false)}
else if(r.kind==='vampire'&&r.game)vampireAct(r.game,i,m,r.host===ws.id);
else if(r.kind==='cards'&&r.game)cardsAct(r.game,i,m,randomInt);
else if(r.kind==='101'&&r.game){if(m.type==='next-101'&&r.host!==ws.id)throw Error('Yalnızca masa sahibi.');act101(r.game,i,m,randomInt)}
else if(m.type==='roll'&&r.game)roll(r.game,i,randomInt(1,7));
else if(m.type==='move'&&r.game)move(r.game,i,m.index);
else throw Error('Geçersiz işlem.');publish(r)}catch(e){send(ws,{type:'error',message:e.message||'İşlem başarısız.'})}});ws.on('close',()=>leave(ws));ws.on('error',()=>leave(ws))});
server.listen(port,'0.0.0.0',()=>{console.log("Let's Be Friend: http://localhost:"+port);addresses().forEach(a=>console.log('Yerel ağ: '+a));if(process.env.OPEN_BROWSER==='1'&&process.platform==='win32'){const child=spawn('explorer.exe',['http://localhost:'+port],{detached:true,stdio:'ignore'});child.on('error',()=>{});child.unref()}});
