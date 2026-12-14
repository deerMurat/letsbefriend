
import * as T from '/three.js';
import {makeVillage,renderVampire} from '/village.js';
import {COLORS,TRACK,LANES,YARDS,cell,legal,newGame,roll,move,layout,homeCount,botChoice,COLOR_NAMES} from '/shared/ludo.js';
const $=id=>document.getElementById(id);let ws,room=null,you,mode='create',timer,boardView=null,local=false,lastDiceRender=0,kind='ludo',villageView=null,phone=null,botMode=false,botTimer=0,botDifficulty='normal';
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3500)}
function send(d){if(['roll','move','reset'].includes(d.type)&&boardView?.busy())return;if(local){try{if(d.type==='leave'){local=false;botMode=false;room=null;render();return}if(botMode&&['roll','move'].includes(d.type)&&room.game.turn!==0)return;if(d.type==='reset'){room.game=newGame(room.players.length);lastDiceRender=0}else if(d.type==='roll')roll(room.game,room.game.turn,Math.floor(Math.random()*6)+1);else if(d.type==='move')move(room.game,room.game.turn,d.index);else return;render()}catch(e){toast(e.message)}return}if(phone){phone.send(d);return}if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(d));else toast('Yerel sunucuya bağlı değilsin.')}
function connect(){ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host);ws.onopen=()=>{$('status').className='online';$('status').textContent='● Yerel ağ hazır'};ws.onclose=()=>{$('status').className='';$('status').textContent='● Bağlantı kesildi';if(room&&!local){room=null;render();toast('Yeniden masaya katıl.')}setTimeout(connect,2000)};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='room'){room=m.room;you=m.you;$('dialog').close();render()}else if(m.type==='left'){room=null;render()}else toast(m.message)}}
if(document.documentElement.dataset.transport==='p2p'){
 const setStatus=s=>{$('status').textContent=s;$('status').className='online'};
 $('addresses').textContent=location.origin;
 document.querySelector('.network p').textContent='Arkadaşların bu adresi kendi telefonlarında açsın. Masa kodunu girerek katılsınlar. İlk bağlantıda internet gerekir; masa sahibi oyunu açık tutmalıdır.';
 try{const {phoneTransport}=await import('/phone-host.js');phone=phoneTransport(m=>{if(m.type==='room'){room=m.room;you=m.you;$('dialog').close();render()}else if(m.type==='left'){if(!local){room=null;render()}}else toast(m.message)},setStatus)}catch{setStatus('● Telefon bağlantısı yüklenemedi')}
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
}else{connect();fetch('/network').then(r=>r.json()).then(a=>$('addresses').textContent=a.join(' · ')||location.origin).catch(()=>$('addresses').textContent=location.origin)}
function openDialog(v,k='ludo'){mode=v;kind=k;$('bot-fields').hidden=v!=='bot';$('dialog-kind').textContent=v==='join'?'YEREL MASA':k==='vampire'?'VAMPİR KÖYLÜ':'KIZMA BİRADER';$('local-fields').hidden=v!=='local';$('name-label').hidden=v==='local';$('name').required=v!=='local';if(v==='local')updateNames();$('title').textContent=v==='bot'?'Botlara karşı oyna':v==='local'?'Tek cihazda oyna':v==='create'?'Masa oluştur':'Masaya katıl';$('submit').textContent=$('title').textContent;$('code-label').hidden=v!=='join';$('code').required=v==='join';$('code').value='';$('name').value=localStorage.getItem('lbf-name')||'';$('dialog').showModal()}
function updateNames(){const root=$('local-names'),old=Array.from(root.querySelectorAll('input'),i=>i.value);root.replaceChildren();for(let i=0;i<Number($('local-count').value);i++){const label=document.createElement('label'),input=document.createElement('input');label.textContent='Oyuncu '+(i+1);input.maxLength=24;input.value=old[i]??('Oyuncu '+(i+1));label.append(input);root.append(label)}}
$('bots').onclick=()=>openDialog('bot');$('local-count').onchange=updateNames;$('local').onclick=()=>openDialog('local');
$('create').onclick=()=>openDialog('create');$('join').onclick=()=>openDialog('join');$('close').onclick=()=>$('dialog').close();$('form').onsubmit=e=>{e.preventDefault();if(mode==='bot'){const name=$('name').value.trim()||'Sen',n=Number($('bot-count').value);botDifficulty=$('bot-difficulty').value;botMode=true;local=true;you='local-0';const players=[{id:you,name,ready:true},...Array.from({length:n},(_,i)=>({id:'bot-'+i,name:['Maviş','Fındık','Kıvılcım'][i],ready:true,bot:true}))];room={code:'LOCAL',kind:'ludo',host:you,players,game:newGame(players.length)};lastDiceRender=0;$('dialog').close();render();return}if(mode==='local'){const players=Array.from($('local-names').querySelectorAll('input'),(input,i)=>({id:'local-'+i,name:input.value.trim()||'Oyuncu '+(i+1),ready:true}));local=true;you=players[0].id;room={code:'LOCAL',kind:'ludo',host:you,players,game:newGame(players.length)};lastDiceRender=0;$('dialog').close();render();return}const name=$('name').value.trim();if(!name)return;localStorage.setItem('lbf-name',name);send({type:mode,name,kind,code:$('code').value.trim()})};document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>['ludo','vampire'].includes(b.dataset.game)?openDialog('create',b.dataset.game):toast('Bu oyun henüz geliştirme aşamasında.'));$('leave').onclick=()=>send({type:'leave'});
function button(label,fn,cls='primary',disabled=false){const b=document.createElement('button');b.className=cls;b.textContent=label;b.disabled=disabled;b.onclick=fn;return b}
function render(){ clearTimeout(botTimer);botTimer=0; document.body.classList.toggle('playing-ludo',!!room&&room.kind!=='vampire');$('home').hidden=!!room;$('room').hidden=!room;if(!room){boardView?.dispose();boardView=null;villageView?.dispose();villageView=null;$('room').classList.remove('village-room');lastDiceRender=0;return}if(room.kind==='vampire'){boardView?.dispose();boardView=null;$('room').classList.add('village-room');$('room-title').textContent='Vampir Köylü';renderVampire(room,you,send);try{if(!villageView)villageView=makeVillage($('board'));villageView.update(room.game?.phase??'lobby')}catch{ $('board').textContent='☾  KÖY'; }return}villageView?.dispose();villageView=null;$('room').classList.remove('village-room');$('room-title').textContent='Kızma Birader';$('room-code').textContent=botMode?'Tek başına · Botlara karşı':local?'Tek cihaz · Sırayla oyna':'Masa kodu: '+room.code;const g=room.game,me=local?(botMode?0:g.turn):room.players.findIndex(p=>p.id===you),host=local||room.host===you;$('players').replaceChildren();room.players.forEach((p,i)=>{const row=document.createElement('div');row.className='player'+(g?.turn===i?' active':'');const dot=document.createElement('span');dot.className='dot';dot.style.background=COLORS[i];const name=document.createElement('span');name.textContent=p.name+(p.bot?' · Bot':(botMode||!local)&&i===me?' (sen)':'');const state=document.createElement('small');state.textContent=g?(g.winner===i?'Kazanan':(g.turn===i?'Sırası onda · ':'')+homeCount(g,i)+'/4'):p.ready?'Hazır':'Bekliyor';row.append(dot,name,state);$('players').append(row)});const a=$('actions');a.replaceChildren();$('log').textContent=g?g.log:'Arkadaşların masa koduyla katılabilir.';
if(!g){lastDiceRender=0;a.append(button(room.players[me]?.ready?'Hazır değilim':'Hazırım',()=>send({type:'ready'})));if(host)a.append(button('Oyunu başlat',()=>send({type:'start'}),'secondary',room.players.length<2||!room.players.every(p=>p.ready)));$('hint').textContent='2–4 oyuncu · Herkes hazır olduğunda başla.'}
else if(g.winner!==null){$('hint').textContent=room.players[g.winner].name+' kazandı!';if(host)a.append(button('Yeni oyun',()=>send({type:'reset'})))}
else{const mine=g.turn===me;$('hint').textContent=local&&!botMode?'Sıra: '+room.players[g.turn].name:mine?'Sıra sende!':'Sıra: '+room.players[g.turn].name;const rollReady=mine&&g.dice===null;
$('hint').textContent=rollReady?'Zarı fırlatmak için masada kaydır':mine?'Işıklı piyona dokun':room.players[g.turn].name+' düşünüyor…';
const dice=document.createElement('span');dice.className='last-die';dice.textContent=g.lastRoll?'Son zar: '+g.lastRoll:'İlk zar bekleniyor';a.append(dice);
const rollControl=button('Zar at',()=>send({type:'roll'}),'secondary accessible-roll',!rollReady);a.append(rollControl);
if(mine&&g.dice!==null){const choices=document.createElement('div');choices.className='moves';for(const i of legal(g))choices.append(button('Piyon '+(i+1),()=>send({type:'move',index:i}),'secondary'));choices.classList.add('accessible-moves');a.append(choices)}if(host)a.append(button('Masayı sıfırla',()=>{if(confirm('Oyun sıfırlansın mı?'))send({type:'reset'})},'secondary'))}
try{$('room').classList.remove('webgl-fallback');if(!boardView)boardView=makeScene($('board'),false,i=>send({type:'move',index:i}),()=>send({type:'roll'}));boardView.setGame(g,room.players.length,me)}catch{$('room').classList.add('webgl-fallback');$('hint').textContent+=' · 3D görüntü başlatılamadı.'}if(botMode&&g&&g.winner===null&&g.turn!==0){
 const expected=room,actor=g.turn;
 function takeTurn(){
  if(room!==expected||!botMode||room.game.turn!==actor||room.game.winner!==null)return;
  if(boardView?.busy()){botTimer=setTimeout(takeTurn,450+Math.random()*350);return}
  const state=room.game;
  if(state.dice===null)roll(state,actor,Math.floor(Math.random()*6)+1);
  else{const i=botChoice(state,botDifficulty);if(i!==null)move(state,actor,i)}
  render();
 }
 const delay=g.dice===null?1550+Math.random()*1150:1800+Math.random()*1700;
 botTimer=setTimeout(takeTurn,delay);
}}

function makeScene(el,hero,onMove,onRoll){const scene=new T.Scene(),renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;el.append(renderer.domElement);const camera=new T.OrthographicCamera(-10,10,10,-10,.1,100);camera.position.set(hero?12:0,hero?17:25,hero?14:3.8);camera.lookAt(0,0,0);scene.add(new T.HemisphereLight(0xfff9e6,0x7c705d,1.7));const light=new T.DirectionalLight(0xffe8ca,1.8);light.position.set(-10,20,8);scene.add(light);const group=new T.Group();scene.add(group);if(hero)group.rotation.y=-.18;const mats=new Map(),geos=new Map(),textures=[];function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));return mats.get(c)}function geo(k,make){if(!geos.has(k))geos.set(k,make());return geos.get(k)}function box(w,h,d,x,y,z,c,parent=group){const m=new T.Mesh(geo([w,h,d].join(','),()=>new T.BoxGeometry(w,h,d)),mat(c));m.position.set(x,y,z);parent.add(m);return m}function coord(x,y){return [x-5,y-5]}

box(12.5,.5,12.5,0,-.38,0,'#80532f');
const woodCanvas=document.createElement('canvas');woodCanvas.width=512;woodCanvas.height=512;const ctx=woodCanvas.getContext('2d');
ctx.fillStyle='#e5bc79';ctx.fillRect(0,0,512,512);
let seed=731;const noise=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(let i=0;i<1250;i++){const x=noise()*512,alpha=.025+noise()*.12;ctx.strokeStyle=(i%3?'rgba(114,65,26,':'rgba(255,244,196,')+alpha+')';ctx.lineWidth=.35+noise()*2;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+noise()*9-4,160,x+noise()*12-6,340,x+noise()*8-4,512);ctx.stroke()}
const woodTex=new T.CanvasTexture(woodCanvas);woodTex.colorSpace=T.SRGBColorSpace;textures.push(woodTex);const surface=box(12.2,.22,12.2,0,.04,0,'#ffffff');surface.material=new T.MeshStandardMaterial({map:woodTex,roughness:.86});mats.set('woodgrain',surface.material);
function disk(x,z,r,color,y=.22,h=.035){const [a,b]=coord(x,z),m=new T.Mesh(geo('disk'+r+','+h,()=>new T.CylinderGeometry(r,r,h,32)),mat(color));m.position.set(a,y,b);group.add(m);return m}
function tile(x,z,color){disk(x,z,.465,'#63482f',.19,.028);disk(x,z,.425,color,.213,.03)}
function label(text,x,z){const c=document.createElement('canvas');c.width=256;c.height=48;const cx=c.getContext('2d');cx.fillStyle='#4e3425';cx.font='bold 24px sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text,128,24);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});mats.set('label'+x+','+z,m);const mesh=new T.Mesh(geo('label',()=>new T.PlaneGeometry(2.5,.47)),m);mesh.rotation.x=-Math.PI/2;const [a,b]=coord(x,z);mesh.position.set(a,.24,b);group.add(mesh)}
for(let c=0;c<4;c++){const [x,z]=YARDS[c],cx=x+.4,cz=z+.4;disk(cx,cz,1.43,'#65472c',.20,.035);disk(cx,cz,1.37,COLORS[c],.23,.045);for(let i=0;i<4;i++){const [px,pz]=cell(c,-1,i);disk(px,pz,.36,'#60472f',.266,.035);disk(px,pz,.31,'#fff9ea',.289,.025)}label('PARK ALANI',cx,cz+(c<2?-1.76:1.76))}
TRACK.forEach(([x,z],i)=>tile(x,z,i%10===0?COLORS[i/10]:'#fffaf0'));
LANES.forEach((row,c)=>row.forEach(([x,z])=>tile(x,z,COLORS[c])));

const pieces=[];for(let c=0;c<4;c++){const row=[];for(let i=0;i<4;i++){const p=new T.Group();p.userData={color:c,index:i};for(const [key,g,y] of [['base',()=>new T.CylinderGeometry(.26,.34,.18,16),.1],['body',()=>new T.CylinderGeometry(.16,.25,.48,16),.42],['head',()=>new T.SphereGeometry(.23,16,10),.78]]){const mesh=new T.Mesh(geo(key,g),mat(COLORS[c]));mesh.position.y=y;p.add(mesh)}const ring=new T.Mesh(geo('ring',()=>new T.TorusGeometry(.40,.045,8,24)),mat('#fff0a1'));ring.rotation.x=-Math.PI/2;ring.position.y=.035;ring.visible=false;p.add(ring);p.userData.ring=ring;group.add(p);row.push(p)}pieces.push(row)}
let current=null,player=-1,frame=0,diceFrame=0,initialized=false,disposed=false,gesture=null,throwDir=new T.Vector2(.6,-.8);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const die=new T.Group();group.add(die);die.position.set(0,.77,0);box(.88,.88,.88,0,0,0,'#fff8df',die);
const pipPatterns={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[-1,1],[1,-1],[1,1]],5:[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]};
const faceNormals={1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1],3:[1,0,0],4:[-1,0,0]};
for(const [value,normal] of Object.entries(faceNormals)){const n=new T.Vector3(...normal),u=new T.Vector3().crossVectors(Math.abs(n.y)>.9?new T.Vector3(0,0,1):new T.Vector3(0,1,0),n).normalize(),v=new T.Vector3().crossVectors(n,u);for(const [x,z] of pipPatterns[value]){const pip=new T.Mesh(geo('die-pip',()=>new T.SphereGeometry(.067,12,8)),mat('#352c26'));pip.position.copy(n.clone().multiplyScalar(.439).addScaledVector(u,x*.25).addScaledVector(v,z*.25));die.add(pip)}}
function faceUp(value){return new T.Quaternion().setFromUnitVectors(new T.Vector3(...faceNormals[value]),new T.Vector3(0,1,0))}
die.quaternion.copy(faceUp(hero?5:1));die.visible=hero;
function animateDice(value){cancelAnimationFrame(diceFrame);diceFrame=0;die.visible=true;const end=faceUp(value);if(reduced){die.position.set(0,.77,0);die.quaternion.copy(end);camera.zoom=1;camera.updateProjectionMatrix();draw();return}
const dir=throwDir.clone().normalize(),start=performance.now(),duration=2450;let fromHint=$('hint').textContent;el.classList.add('dice-in-flight');$('room').classList.add('rolling-dice');$('hint').textContent='Zar yuvarlanıyor…';
function step(now){if(disposed)return;const t=Math.min(1,(now-start)/duration);if(t<.48){const q=t/.48,travel=Math.sin(Math.PI*q)*2.05;die.position.set(dir.x*travel,.77+Math.abs(Math.sin(q*Math.PI*3))*1.5*(1-q),dir.y*travel);const spin=new T.Quaternion().setFromEuler(new T.Euler(q*15,q*9,q*11));die.quaternion.copy(spin);if(q>.72)die.quaternion.slerp(end,(q-.72)/.28);camera.zoom=1}else{die.position.set(0,.77,0);die.quaternion.copy(end);const z=(t-.48)/.52;camera.zoom=1+1.65*(z<.24?z/.24:z<.72?1:(1-z)/.28);$('hint').textContent='Gelen zar: '+value}camera.updateProjectionMatrix();draw();if(t<1)diceFrame=requestAnimationFrame(step);else{diceFrame=0;camera.zoom=1;camera.updateProjectionMatrix();el.classList.remove('dice-in-flight');$('room').classList.remove('rolling-dice');$('hint').textContent=fromHint;draw()}}
diceFrame=requestAnimationFrame(step)}
function draw(){if(!disposed)renderer.render(scene,camera)}
function setGame(g,count=4,me=-1){
 const previous=current;current=g?JSON.parse(JSON.stringify(g)):null;player=me;cancelAnimationFrame(frame);frame=0;if(!hero){if(!g||g.rollCount===0){cancelAnimationFrame(diceFrame);diceFrame=0;die.visible=!!g;die.position.set(0,.77,0);die.quaternion.copy(faceUp(1));camera.zoom=1;camera.updateProjectionMatrix();el.classList.remove('dice-in-flight');$('room').classList.remove('rolling-dice')}else{die.visible=true;if(g.rollCount>0&&g.rollCount!==previous?.rollCount)animateDice(g.lastRoll);else if(!diceFrame)die.quaternion.copy(faceUp(g.lastRoll||1));}}
 const targets=layout(g?g.pawns:Array.from({length:count},()=>[-1,-1,-1,-1]));
 const allowed=g&&g.turn===me?legal(g):[];const motions=[];
 pieces.forEach((row,c)=>row.forEach((p,i)=>{
  p.visible=c<count;p.userData.ring.visible=p.visible&&c===me&&allowed.includes(i);
  if(!p.visible)return;
  const q=targets[c][i],end=new T.Vector3(q.x-5,.32,q.z-5),from=p.position.clone();
  p.scale.setScalar(q.scale);
  const changed=initialized&&previous&&g&&previous.pawns[c]?.[i]!==g.pawns[c]?.[i];
  if(changed&&!reduced){const old=previous.pawns[c][i],now=g.pawns[c][i],waypoints=[];
   if(old>=0&&now>old){for(let step=old+1;step<=now;step++){const [x,z]=cell(c,step,i);waypoints.push(new T.Vector3(x-5,.32,z-5))}}
   if(waypoints.length)waypoints[waypoints.length-1]=end;else waypoints.push(end);
   motions.push({p,from,waypoints,end,duration:Math.min(740,220+waypoints.length*65)});
  }else if(initialized&&previous&&g&&from.distanceTo(end)>.01&&!reduced){motions.push({p,from,waypoints:[end],end,duration:180})}
  else p.position.copy(end);
 }));
 initialized=true;
 if(!motions.length){draw();return}
 const start=performance.now();function tick(now){let active=false;for(const m of motions){const t=Math.min(1,(now-start)/m.duration),progress=t*m.waypoints.length,k=Math.min(m.waypoints.length-1,Math.floor(progress)),u=t===1?1:progress-k;const a=k===0?m.from:m.waypoints[k-1],b=m.waypoints[k];m.p.position.lerpVectors(a,b,u*u*(3-2*u));m.p.position.y+=Math.sin(Math.PI*u)*.48;if(t<1)active=true;else m.p.position.copy(m.end)}draw();frame=active?requestAnimationFrame(tick):0}frame=requestAnimationFrame(tick)
}
function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const a=w/h,k=hero?7.9:6.55;camera.left=-k*Math.max(1,a);camera.right=-camera.left;camera.top=k*Math.max(1,1/a);camera.bottom=-camera.top;camera.updateProjectionMatrix();draw()}

const canvas=renderer.domElement;
function canRoll(){return !hero&&!frame&&!diceFrame&&current&&current.winner===null&&current.turn===player&&current.dice===null&&onRoll}
canvas.addEventListener('pointerdown',e=>{if(hero||!e.isPrimary)return;gesture={x:e.clientX,y:e.clientY,id:e.pointerId};try{canvas.setPointerCapture(e.pointerId)}catch{}});
canvas.addEventListener('pointercancel',()=>{gesture=null});
canvas.addEventListener('pointerup',e=>{
 if(hero||!gesture||e.pointerId!==gesture.id)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
 if(Math.hypot(dx,dy)>24){if(canRoll()){throwDir.set(dx,dy).normalize();onRoll()}return}
 if(frame||diceFrame||!current||current.winner!==null||current.turn!==player||!onMove)return;
 const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const hit=ray.intersectObjects(pieces[player].filter(p=>p.visible),true)[0];if(hit&&legal(current).includes(hit.object.parent.userData.index))onMove(hit.object.parent.userData.index)
});
if(!hero){canvas.tabIndex=0;canvas.setAttribute('aria-label','Kızma Birader masası. Zar atmak için kaydır veya boşluk tuşuna bas.');canvas.addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='Enter')&&canRoll()){e.preventDefault();onRoll()}})}
const observer=new ResizeObserver(resize);observer.observe(el);setGame(null);resize();return {setGame,busy:()=>!!(frame||diceFrame),dispose(){disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(diceFrame);el.classList.remove('dice-in-flight');$('room').classList.remove('rolling-dice');observer.disconnect();geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove()}}}
try{makeScene($('hero-art'),true)}catch{$('hero-art').textContent='♟ ⚄ ♟';$('hero-art').style.cssText+=';display:grid;place-items:center;font-size:60px;color:#547c5f'}
