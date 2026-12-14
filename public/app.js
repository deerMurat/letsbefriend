
import * as T from '/three.js';
import {new101,act101,view101,bot101} from '/shared/okey101.js';
import {make101Table,unlock101} from '/okey101-table.js';
import {newCards,cardsAct,cardsView,cardBot,COLORS as CARD_COLORS,COLOR_NAMES as CARD_NAMES,LABELS as CARD_LABELS} from '/shared/cards.js';
import {makeCardsTable,unlockCardsAudio} from '/cards-table.js';
import {makeVillage,renderVampire} from '/village.js';
import {COLORS,TRACK,LANES,YARDS,cell,legal,newGame,roll,move,layout,homeCount,botChoice,COLOR_NAMES} from '/shared/ludo.js';
const $=id=>document.getElementById(id);let ws,room=null,you,mode='create',timer,boardView=null,local=false,lastDiceRender=0,kind='ludo',villageView=null,phone=null,botMode=false,botTimer=0,botDifficulty='normal',cardView=null,localCards=null,unoTimer=0,unoClock=0,okeyView=null,local101=null;
const cardRng=(a,b)=>a+Math.floor(Math.random()*(b-a));
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3500)}
function send(d){if(room?.kind==='101'&&local&&d.type!=='leave'){try{if(okeyView?.busy())return;if(d.type==='reset'){okeyView?.dispose();okeyView=null;local101=new101(cardRng,{rounds:local101.rounds})}else act101(local101,0,d,cardRng);room.game=view101(local101,0);render()}catch(e){toast(e.message)}return}if(room?.kind==='cards'&&local&&d.type!=='leave'){try{if(cardView?.busy()&&!['uno','expire-uno'].includes(d.type))return;if(d.type==='reset'){cardView?.dispose();cardView=null;localCards=newCards(room.players.length,cardRng,{stack:localCards.stack})}else{cardsAct(localCards,0,d,cardRng)}room.game=cardsView(localCards,0);render()}catch(e){toast(e.message)}return}if(['roll','move','reset'].includes(d.type)&&boardView?.busy())return;if(local){try{if(d.type==='leave'){local=false;botMode=false;localCards=null;local101=null;room=null;render();return}if(botMode&&['roll','move'].includes(d.type)&&room.game.turn!==0)return;if(d.type==='reset'){room.game=newGame(room.players.length);lastDiceRender=0}else if(d.type==='roll')roll(room.game,room.game.turn,Math.floor(Math.random()*6)+1);else if(d.type==='move')move(room.game,room.game.turn,d.index);else return;render()}catch(e){toast(e.message)}return}if(phone){phone.send(d);return}if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(d));else toast('Yerel sunucuya bağlı değilsin.')}
function connect(){ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host);ws.onopen=()=>{$('status').className='online';$('status').textContent='● Yerel ağ hazır'};ws.onclose=()=>{$('status').className='';$('status').textContent='● Bağlantı kesildi';if(room&&!local){room=null;render();toast('Yeniden masaya katıl.')}setTimeout(connect,2000)};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='room'){room=m.room;you=m.you;$('dialog').close();render()}else if(m.type==='left'){room=null;render()}else toast(m.message)}}
if(document.documentElement.dataset.transport==='p2p'){
 const setStatus=s=>{$('status').textContent=s;$('status').className='online'};
 $('addresses').textContent=location.origin;
 document.querySelector('.network p').textContent='Arkadaşların bu adresi kendi telefonlarında açsın. Masa kodunu girerek katılsınlar. İlk bağlantıda internet gerekir; masa sahibi oyunu açık tutmalıdır.';
 try{const {phoneTransport}=await import('/phone-host.js');phone=phoneTransport(m=>{if(m.type==='room'){room=m.room;you=m.you;$('dialog').close();render()}else if(m.type==='left'){if(!local){room=null;render()}}else toast(m.message)},setStatus)}catch{setStatus('● Telefon bağlantısı yüklenemedi')}
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
}else{connect();fetch('/network').then(r=>r.json()).then(a=>$('addresses').textContent=a.join(' · ')||location.origin).catch(()=>$('addresses').textContent=location.origin)}
function openDialog(v,k='ludo'){mode=v;kind=k;$('okey-mode').hidden=k!=='101'||v==='join';$('okey-network').hidden=k!=='101'||v!=='bot';$('okey-solo').hidden=k!=='101'||v!=='create';$('bot-count-label').hidden=k==='101';$('cards-mode').hidden=k!=='cards'||v==='join';$('cards-network').hidden=k!=='cards'||v!=='bot';$('cards-solo').hidden=k!=='cards'||v!=='create';$('bot-fields').hidden=v!=='bot';$('dialog-kind').textContent=v==='join'?'YEREL MASA':k==='vampire'?'VAMPİR KÖYLÜ':k==='cards'?'RENKLİ KARTLAR':k==='101'?'101 OKEY':'KIZMA BİRADER';$('local-fields').hidden=v!=='local';$('name-label').hidden=v==='local';$('name').required=v!=='local';if(v==='local')updateNames();$('title').textContent=v==='bot'?'Botlara karşı oyna':v==='local'?'Tek cihazda oyna':v==='create'?'Masa oluştur':'Masaya katıl';$('submit').textContent=$('title').textContent;$('code-label').hidden=v!=='join';$('code').required=v==='join';$('code').value='';$('name').value=localStorage.getItem('lbf-name')||'';if(!$('dialog').open)$('dialog').showModal()}
function updateNames(){const root=$('local-names'),old=Array.from(root.querySelectorAll('input'),i=>i.value);root.replaceChildren();for(let i=0;i<Number($('local-count').value);i++){const label=document.createElement('label'),input=document.createElement('input');label.textContent='Oyuncu '+(i+1);input.maxLength=24;input.value=old[i]??('Oyuncu '+(i+1));label.append(input);root.append(label)}}
$('okey-network').onclick=()=>openDialog('create','101');$('okey-solo').onclick=()=>openDialog('bot','101');$('cards-network').onclick=()=>openDialog('create','cards');$('cards-solo').onclick=()=>openDialog('bot','cards');$('bots').onclick=()=>openDialog('bot');$('local-count').onchange=updateNames;$('local').onclick=()=>openDialog('local');
$('create').onclick=()=>openDialog('create');$('join').onclick=()=>openDialog('join');$('close').onclick=()=>$('dialog').close();$('form').onsubmit=e=>{e.preventDefault();if(kind==='cards'||mode==='join')unlockCardsAudio();if(kind==='101'||mode==='join')unlock101();if(mode==='bot'){const name=$('name').value.trim()||'Sen',n=kind==='101'?3:Number($('bot-count').value);botDifficulty=$('bot-difficulty').value;botMode=true;local=true;you='local-0';const players=[{id:you,name,ready:true},...Array.from({length:n},(_,i)=>({id:'bot-'+i,name:['Maviş','Fındık','Kıvılcım'][i],ready:true,bot:true}))];if(kind==='101'){local101=new101(cardRng,{rounds:Number($('okey-rounds').value)});room={code:'LOCAL',kind:'101',host:you,players,game:view101(local101,0)}}else if(kind==='cards'){localCards=newCards(players.length,cardRng,{stack:$('cards-stack').checked});room={code:'LOCAL',kind:'cards',host:you,players,game:cardsView(localCards,0)}}else room={code:'LOCAL',kind:'ludo',host:you,players,game:newGame(players.length)};lastDiceRender=0;$('dialog').close();render();return}if(mode==='local'){const players=Array.from($('local-names').querySelectorAll('input'),(input,i)=>({id:'local-'+i,name:input.value.trim()||'Oyuncu '+(i+1),ready:true}));local=true;you=players[0].id;room={code:'LOCAL',kind:'ludo',host:you,players,game:newGame(players.length)};lastDiceRender=0;$('dialog').close();render();return}const name=$('name').value.trim();if(!name)return;localStorage.setItem('lbf-name',name);send({type:mode,name,kind,stack:$('cards-stack').checked,rounds:Number($('okey-rounds').value),code:$('code').value.trim()})};document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>['cards','101'].includes(b.dataset.game)?openDialog('bot',b.dataset.game):['ludo','vampire'].includes(b.dataset.game)?openDialog('create',b.dataset.game):toast('Bu oyun henüz geliştirme aşamasında.'));$('leave').onclick=()=>send({type:'leave'});
function button(label,fn,cls='primary',disabled=false){const b=document.createElement('button');b.className=cls;b.textContent=label;b.disabled=disabled;b.onclick=fn;return b}
function render(){ clearTimeout(botTimer);botTimer=0;clearTimeout(unoTimer);clearInterval(unoClock);unoTimer=unoClock=0; document.body.classList.toggle('playing-ludo',!!room&&room.kind!=='vampire');$('room').classList.toggle('okey-active',room?.kind==='101'&&!!room.game);$('room').classList.toggle('cards-active',room?.kind==='cards'&&!!room.game);$('room').classList.toggle('table-first',!!room&&room.kind!=='vampire'&&!!room.game);$('home').hidden=!!room;$('room').hidden=!room;if(room?.kind!=='101'||!room.game){okeyView?.dispose();okeyView=null}if(room?.kind!=='cards'||!room.game){cardView?.dispose();cardView=null}if(!room){boardView?.dispose();boardView=null;villageView?.dispose();villageView=null;$('room').classList.remove('village-room');lastDiceRender=0;return}if(room.kind==='101'){boardView?.dispose();boardView=null;villageView?.dispose();villageView=null;$('room').classList.remove('village-room');render101Room();return}if(room.kind==='cards'){boardView?.dispose();boardView=null;villageView?.dispose();villageView=null;$('room').classList.remove('village-room');renderCardRoom();return}if(room.kind==='vampire'){boardView?.dispose();boardView=null;$('room').classList.add('village-room');$('room-title').textContent='Vampir Köylü';renderVampire(room,you,send);try{if(!villageView)villageView=makeVillage($('board'));villageView.update(room.game?.phase??'lobby')}catch{ $('board').textContent='☾  KÖY'; }return}villageView?.dispose();villageView=null;$('room').classList.remove('village-room');$('room-title').textContent='Kızma Birader';$('room-code').textContent=botMode?'Tek başına · Botlara karşı':local?'Tek cihaz · Sırayla oyna':'Masa kodu: '+room.code;const g=room.game,me=local?(botMode?0:g.turn):room.players.findIndex(p=>p.id===you),host=local||room.host===you;$('players').replaceChildren();room.players.forEach((p,i)=>{const row=document.createElement('div');row.className='player'+(g?.turn===i?' active':'');const dot=document.createElement('span');dot.className='dot';dot.style.background=COLORS[i];const name=document.createElement('span');name.textContent=p.name+(p.bot?' · Bot':(botMode||!local)&&i===me?' (sen)':'');const state=document.createElement('small');state.textContent=g?(g.winner===i?'Kazanan':(g.turn===i?'Sırası onda · ':'')+homeCount(g,i)+'/4'):p.ready?'Hazır':'Bekliyor';row.append(dot,name,state);$('players').append(row)});const a=$('actions');a.replaceChildren();$('log').textContent=g?g.log:'Arkadaşların masa koduyla katılabilir.';
if(!g){lastDiceRender=0;a.append(button(room.players[me]?.ready?'Hazır değilim':'Hazırım',()=>send({type:'ready'})));if(host)a.append(button('Oyunu başlat',()=>send({type:'start'}),'secondary',room.players.length<2||!room.players.every(p=>p.ready)));$('hint').textContent='2–4 oyuncu · Herkes hazır olduğunda başla.'}
else if(g.winner!==null){$('hint').textContent=room.players[g.winner].name+' kazandı!';if(host)a.append(button('Yeni oyun',()=>send({type:'reset'})))}
else{const mine=g.turn===me;$('hint').textContent=local&&!botMode?'Sıra: '+room.players[g.turn].name:mine?'Sıra sende!':'Sıra: '+room.players[g.turn].name;const rollReady=mine&&g.dice===null;
$('hint').textContent=rollReady?'Zarın üzerinden kaydır • Boş alanda sürükle: kamera':mine?'Işıklı piyona dokun':room.players[g.turn].name+' düşünüyor…';
const dice=document.createElement('span');dice.className='last-die';dice.textContent=g.lastRoll?'Son zar: '+g.lastRoll:'İlk zar bekleniyor';a.append(dice);
const rollControl=button('Zar at',()=>send({type:'roll'}),'secondary accessible-roll',!rollReady);a.append(rollControl);
if(mine&&g.dice!==null){const choices=document.createElement('div');choices.className='moves';for(const i of legal(g))choices.append(button('Piyon '+(i+1),()=>send({type:'move',index:i}),'secondary'));choices.classList.add('accessible-moves');a.append(choices)}if(host)a.append(button('Masayı sıfırla',()=>{if(confirm('Oyun sıfırlansın mı?'))send({type:'reset'})},'secondary'))}
try{$('room').classList.remove('webgl-fallback');if(!boardView)boardView=makeScene($('board'),false,i=>send({type:'move',index:i}),()=>send({type:'roll'}));boardView.setGame(g,room.players.length,me,room.players)}catch{$('room').classList.add('webgl-fallback');$('hint').textContent+=' · 3D görüntü başlatılamadı.'}if(botMode&&g&&g.winner===null&&g.turn!==0){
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

function render101Room(){
 const g=room.game,me=local?0:room.players.findIndex(p=>p.id===you),host=local||room.host===you,a=$('actions');
 $('room-title').textContent='101 Okey';$('room-code').textContent=(local?'3 bot':'Masa '+room.code)+(g?' · El '+g.round+'/'+g.rounds:'');$('room').classList.remove('webgl-fallback');
 $('players').replaceChildren();a.replaceChildren();$('log').textContent='';
 for(const [i,p] of room.players.entries()){const row=document.createElement('div');row.className='player'+(g?.turn===i?' active':'');row.textContent=p.name+(i===me?' (sen)':'')+' · '+(g?g.scores[i]+' puan':p.ready?'Hazır':'Bekliyor');$('players').append(row)}
 if(!g){$('board').replaceChildren();$('hint').textContent='Dört oyuncu hazır olduğunda başla.';a.append(button(room.players[me]?.ready?'Hazır değilim':'Hazırım',()=>send({type:'ready'})));if(host)a.append(button('Taşları dağıt',()=>send({type:'start'}),'primary',room.players.length!==4||!room.players.every(p=>p.ready)));return}
 const mine=g.turn===me&&g.phase!=='end';
 if(g.phase==='end'){
 const ranked=g.scores.map((score,i)=>({i,score})).sort((x,y)=>x.score-y.score);
 $('hint').textContent=(g.done?'MAÇ SONU • ':'EL SONU • ')+ranked.map((x,i)=>(i+1)+'. '+room.players[x.i].name+' '+x.score).join(' · ');
 if(host)a.append(button(g.done?'Yeni maç':'Sonraki el',()=>send({type:g.done?'reset':'next-101'}),'primary'));
 }else{
 $('hint').textContent=mine?(g.phase==='draw'?'SIRA SENDE • Taş çek':'SIRA SENDE • Taşları seç, aç veya yana at'):room.players[g.turn].name+' oynuyor…';
 const controls=document.createElement('div');controls.className='okey-controls';
 const cmd=(label,m,cls='secondary')=>button(label,()=>okeyView?.action(m),cls);
 controls.append(cmd('Renk diz',{type:'sort',mode:'color'}),cmd('Sayı diz',{type:'sort',mode:'number'}));
 if(mine&&g.phase==='discard'){
 controls.append(cmd('Per öner',{type:'suggest',mode:'series'}),cmd('Çift öner',{type:'suggest',mode:'pairs'}),cmd('Per ekle',{type:'stage',mode:'series'}),cmd('Çift ekle',{type:'stage',mode:'pairs'}),cmd('Aç / işle',{type:'submit'},'primary'),cmd('Temizle',{type:'clear'}));
 }
 a.append(controls);
 const summary=document.createElement('div');summary.className='okey-preview';summary.id='okey-preview';summary.textContent=g.opened[me]?'Elin açık • Taş işle veya yeni per aç':'101 puan veya 5 çift ile aç';a.append(summary);
 }
 function notify(info){if(info.error){toast(info.error);return}const node=$('okey-preview');if(node&&g.phase!=='end')node.textContent=(info.staged?(info.mode==='pairs'?info.staged+'/5 çift':info.score+'/101 puan')+' · '+info.preview:g.opened[me]?'Elin açık • Taş işle':'101 puan veya 5 çift ile aç')+(info.selected?' · '+info.selected+' taş seçili':'')}
 try{if(!okeyView)okeyView=make101Table($('board'),send,info=>{if(info.error){toast(info.error);return}const node=$('okey-preview');if(node)node.textContent=(info.staged?(info.mode==='pairs'?info.staged+'/5 çift':info.score+'/101 puan')+' · '+info.preview:'101 puan veya 5 çift ile aç')+(info.selected?' · '+info.selected+' taş seçili':'')});okeyView.setView(g,room.players,me)}catch(e){$('room').classList.add('webgl-fallback');$('hint').textContent+=' · 3D açılamadı';console.warn(e)}
 if(local&&g.phase!=='end'&&g.turn!==0){const expected=local101,actor=g.turn;function step(){if(local101!==expected||room?.kind!=='101'||local101.turn!==actor||local101.phase==='end')return;if(okeyView?.busy()){botTimer=setTimeout(step,220);return}try{const m=bot101(view101(local101,actor),actor,botDifficulty);act101(local101,actor,m,cardRng);room.game=view101(local101,0);render()}catch(e){toast(e.message)}}botTimer=setTimeout(step,(g.phase==='draw'?950:1300)+Math.random()*950)}
}
function renderCardRoom(){
 const g=room.game,me=local?0:room.players.findIndex(p=>p.id===you),host=local||room.host===you;
 $('room-title').textContent='Renkli Kartlar';$('room-code').textContent=local?'Botlara karşı · '+(g.stack?'Kombo modu':'Klasik mod'):'Masa kodu: '+room.code;
 $('room').classList.remove('webgl-fallback');$('players').replaceChildren();const a=$('actions');a.replaceChildren();$('log').textContent='';
 for(const [i,p] of room.players.entries()){const row=document.createElement('div');row.className='player'+(g?.turn===i?' active':'');const name=document.createElement('span');name.textContent=p.name+(i===me?' (sen)':p.bot?' (bot)':'');const info=document.createElement('small');info.textContent=g?(g.ranking.includes(i)?(g.ranking.indexOf(i)+1)+'. sıra':g.counts[i]+' kart'):p.ready?'Hazır':'Bekliyor';row.append(name,info);$('players').append(row)}
 if(!g){$('board').replaceChildren();$('hint').textContent='2–4 oyuncu • Arkadaşların masa koduyla katılsın';a.append(button(room.players[me]?.ready?'Hazır değilim':'Hazırım',()=>send({type:'ready'})));if(host)a.append(button('Kartları dağıt',()=>send({type:'start'}),'primary',room.players.length<2||!room.players.every(p=>p.ready)));return}
 if(g.winner!==null){$('hint').textContent=g.ranking.map((id,i)=>(i+1)+'. '+room.players[id].name).join(' • ');if(host)a.append(button('Yeni el',()=>send({type:'reset'})))}
 else{
  const mine=g.turn===me&&!g.ranking.includes(me);$('hint').textContent=g.ranking.includes(me)?(g.ranking.indexOf(me)+1)+'. sırada bitirdin • Diğer oyuncular devam ediyor':g.unoPending!==null?(g.unoPending===me?'Tek kart! UNO söylemek için süre başladı.':room.players[g.unoPending].name+' UNO söyleyebilir…'):mine?(g.pending?'+'+g.pending+' kart cezası • Uygun kartla yığ veya desteye dokun':'Aynı değerleri dokunarak seç • Ortaya sürükle • Desteden çek'):room.players[g.turn].name+' düşünüyor…';
  if(mine){a.append(button('Kart çek',()=>cardView?cardView.action({type:'draw-card'}):send({type:'draw-card'}),'secondary accessible-roll',g.drawn!==null));
   const choices=document.createElement('div');choices.className='moves accessible-moves';
   for(const c of g.hand.filter(c=>g.legal.includes(c.id))){if(c.color==='wild'){for(const color of CARD_COLORS)choices.append(button((CARD_LABELS[c.value]||c.value)+' '+CARD_NAMES[color],()=>send({type:'play-card',id:c.id,color}),'secondary'))}else choices.append(button(CARD_NAMES[c.color]+' '+(CARD_LABELS[c.value]||c.value),()=>send({type:'play-card',id:c.id}),'secondary'))}
   if(g.drawn!==null)choices.append(button('Pas',()=>send({type:'pass-card'}),'secondary'));a.append(choices)}
  if(g.unoPending===me&&g.unoRemaining>0){
   const call=button('UNO!',()=>{call.disabled=true;send({type:'uno'})},'uno-call');
   call.setAttribute('aria-label','UNO söyle');a.append(call);
   const received=performance.now();
   function countDown(){const elapsed=performance.now()-received,left=Math.max(0,g.unoRemaining-elapsed),anim=Math.max(0,g.unoAnimationRemaining-elapsed);call.textContent=left>0?'UNO! '+(anim>0?'• ŞİMDİ SÖYLE':(Math.min(1.8,left/1000)).toFixed(1)+' sn'):'UNO SÜRESİ DOLDU';call.disabled=left<=0;call.style.setProperty('--uno-progress',String(Math.min(1,left/1800)));if(left<=0)clearInterval(unoClock)}
   countDown();unoClock=setInterval(countDown,70);
  }
  if(host)a.append(button('Yeni el',()=>{if(confirm('Yeni el başlatılsın mı?'))send({type:'reset'})},'secondary'));
 }
 try{if(!cardView)cardView=makeCardsTable($('board'),send);cardView.setView(g,room.players,me)}catch(e){$('room').classList.add('webgl-fallback');$('hint').textContent=(g.turn===me&&g.unoPending===null&&g.winner===null&&!g.ranking.includes(me)?'SIRA SENDE! • ':'')+$('hint').textContent+' · 3D başlatılamadı';console.warn(e)}

 if(g.unoPending!==null&&g.winner===null){
  const expected=room,deadline=g.unoDeadline;
  if(local&&g.unoPending!==0){
   const actor=g.unoPending;
   botTimer=setTimeout(()=>{if(room!==expected||localCards?.unoUntil!==deadline||localCards.unoPending!==actor)return;try{cardsAct(localCards,actor,Date.now()>=deadline?{type:'expire-uno',deadline}:{type:'uno'},cardRng);room.game=cardsView(localCards,0);render()}catch(e){toast(e.message)}},Math.min(Math.max(50,g.unoRemaining-100),g.unoAnimationRemaining+400+Math.random()*650));
  }else if(host){
   unoTimer=setTimeout(()=>{if(room!==expected||room.game?.unoDeadline!==deadline)return;send({type:'expire-uno',deadline})},g.unoRemaining+100);
  }
  return;
 }
 if(local&&g.winner===null&&g.turn!==0){
  const expected=room,actor=g.turn;
  function step(){
   if(room!==expected||!localCards||localCards.winner!==null||localCards.turn!==actor)return;
   if(cardView?.busy()){botTimer=setTimeout(step,180+Math.random()*220);return}
   const action=cardBot(localCards,actor,botDifficulty),think=['play-card','play-cards'].includes(action.type)?450+Math.random()*650:200+Math.random()*400;
   cardView?.previewBot(actor,action);
   botTimer=setTimeout(()=>{if(room!==expected||localCards?.turn!==actor||localCards.winner!==null)return;try{cardsAct(localCards,actor,action,cardRng);room.game=cardsView(localCards,0);render()}catch(e){toast(e.message)}},think)
  }
  botTimer=setTimeout(step,(g.combo>=2?950:1500)+Math.random()*(botDifficulty==='easy'?1750:1100));
 }

}

function makeScene(el,hero,onMove,onRoll){const scene=new T.Scene(),renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;el.append(renderer.domElement);const camera=new T.OrthographicCamera(-10,10,10,-10,.1,100);let yaw=hero?.70:0,elevation=hero?.88:1.13;function orient(){const r=30;camera.position.set(r*Math.cos(elevation)*Math.sin(yaw),r*Math.sin(elevation),r*Math.cos(elevation)*Math.cos(yaw));camera.lookAt(0,0,0)}orient();scene.add(new T.HemisphereLight(0xfff9e6,0x7c705d,1.7));const light=new T.DirectionalLight(0xffe8ca,1.8);light.position.set(-10,20,8);scene.add(light);const group=new T.Group();scene.add(group);if(hero)group.rotation.y=-.18;const mats=new Map(),geos=new Map(),textures=[];function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));return mats.get(c)}function geo(k,make){if(!geos.has(k))geos.set(k,make());return geos.get(k)}function box(w,h,d,x,y,z,c,parent=group){const m=new T.Mesh(geo([w,h,d].join(','),()=>new T.BoxGeometry(w,h,d)),mat(c));m.position.set(x,y,z);parent.add(m);return m}function coord(x,y){return [x-5,y-5]}

box(12.5,.5,12.5,0,-.38,0,'#80532f');
const woodCanvas=document.createElement('canvas');woodCanvas.width=512;woodCanvas.height=512;const ctx=woodCanvas.getContext('2d');
ctx.fillStyle='#e5bc79';ctx.fillRect(0,0,512,512);
let seed=731;const noise=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(let i=0;i<1250;i++){const x=noise()*512,alpha=.025+noise()*.12;ctx.strokeStyle=(i%3?'rgba(114,65,26,':'rgba(255,244,196,')+alpha+')';ctx.lineWidth=.35+noise()*2;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+noise()*9-4,160,x+noise()*12-6,340,x+noise()*8-4,512);ctx.stroke()}
const woodTex=new T.CanvasTexture(woodCanvas);woodTex.colorSpace=T.SRGBColorSpace;textures.push(woodTex);const surface=box(12.2,.22,12.2,0,.04,0,'#ffffff');surface.material=new T.MeshStandardMaterial({map:woodTex,roughness:.86});mats.set('woodgrain',surface.material);
function disk(x,z,r,color,y=.22,h=.035){const [a,b]=coord(x,z),m=new T.Mesh(geo('disk'+r+','+h,()=>new T.CylinderGeometry(r,r,h,32)),mat(color));m.position.set(a,y,b);group.add(m);return m}
function tile(x,z,color){disk(x,z,.465,'#63482f',.19,.028);disk(x,z,.425,color,.213,.03)}
function label(text,x,z){const c=document.createElement('canvas');c.width=256;c.height=48;const cx=c.getContext('2d');cx.fillStyle='#4e3425';cx.font='bold 24px sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text,128,24);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});mats.set('label'+x+','+z,m);const mesh=new T.Mesh(geo('label',()=>new T.PlaneGeometry(2.5,.47)),m);mesh.rotation.x=-Math.PI/2;const [a,b]=coord(x,z);mesh.position.set(a,.24,b);group.add(mesh)}
const plaques=[],turnRings=[];
for(let c=0;c<4;c++){const [x,z]=YARDS[c],cx=x+.4,cz=z+.4;disk(cx,cz,1.43,'#65472c',.20,.035);disk(cx,cz,1.37,COLORS[c],.23,.045);for(let i=0;i<4;i++){const [px,pz]=cell(c,-1,i);disk(px,pz,.36,'#60472f',.266,.035);disk(px,pz,.31,'#fff9ea',.289,.025)}const ringMat=new T.MeshStandardMaterial({color:0xffe7a1,emissive:0xffb536,emissiveIntensity:.7,roughness:.5});mats.set('turn-ring'+c,ringMat);
 const halo=new T.Mesh(geo('park-halo',()=>new T.TorusGeometry(1.49,.065,10,48)),ringMat);halo.rotation.x=-Math.PI/2;halo.position.set(cx-5,.29,cz-5);halo.visible=false;group.add(halo);turnRings.push(halo);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;const ctx=canvas.getContext('2d');const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
 const material=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});mats.set('player-plaque'+c,material);
 const mesh=new T.Mesh(geo('player-plaque',()=>new T.PlaneGeometry(3.15,.98)),material);mesh.rotation.x=-Math.PI/2;mesh.position.set(cx-5,.26,cz-5+(c<2?-1.87:1.87));group.add(mesh);plaques.push({mesh,ctx,tex,key:''});
}
function paintPlayers(g,players=[],me=-1){
 for(let c=0;c<4;c++){
  const p=players[c],active=!!g&&g.winner===null&&g.turn===c,won=g?.winner===c,plate=plaques[c],visible=hero||!!p;
  plate.mesh.visible=visible;turnRings[c].visible=visible&&(active||won);
  const name=p?.name||'PARK ALANI',status=won?'KAZANDI':active?(g.dice===null?(p?.bot?'ZAR ATACAK':'ZAR AT'):(p?.bot?'DÜŞÜNÜYOR':'PİYON SEÇ')):g?homeCount(g,c)+'/4 EVDE':p?(p.ready?'HAZIR':'BEKLİYOR'):'';
  const key=JSON.stringify([name,status,active,won,p?.bot,c===me]);if(key===plate.key)continue;plate.key=key;
  const ctx=plate.ctx;ctx.clearRect(0,0,512,160);ctx.fillStyle=active||won?'#fff2bb':'#f6e1b7';ctx.strokeStyle=active||won?'#c48b26':COLORS[c];ctx.lineWidth=active||won?9:5;
  ctx.beginPath();ctx.roundRect(7,7,498,146,23);ctx.fill();ctx.stroke();ctx.fillStyle='#352a20';ctx.textAlign='center';ctx.textBaseline='middle';
  let font=48;ctx.font='bold '+font+'px sans-serif';const title=name+(p?.bot?' · Bot':c===me?' · Sen':'');while(ctx.measureText(title).width>450&&font>22){font-=2;ctx.font='bold '+font+'px sans-serif'}ctx.fillText(title,256,57,450);
  ctx.font='bold 27px sans-serif';ctx.fillStyle=active||won?'#865400':'#635342';ctx.fillText(status,256,115,450);plate.tex.needsUpdate=true;
 }
}
function orientPlaques(){for(const p of plaques)p.mesh.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),yaw).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2))}
orientPlaques();paintPlayers(null);
TRACK.forEach(([x,z],i)=>tile(x,z,i%10===0?COLORS[i/10]:'#fffaf0'));
LANES.forEach((row,c)=>row.forEach(([x,z])=>tile(x,z,COLORS[c])));

const pieces=[];for(let c=0;c<4;c++){const row=[];for(let i=0;i<4;i++){const p=new T.Group();p.userData={color:c,index:i};for(const [key,g,y] of [['base',()=>new T.CylinderGeometry(.26,.34,.18,16),.1],['body',()=>new T.CylinderGeometry(.16,.25,.48,16),.42],['head',()=>new T.SphereGeometry(.23,16,10),.78]]){const mesh=new T.Mesh(geo(key,g),mat(COLORS[c]));mesh.position.y=y;p.add(mesh)}const ring=new T.Mesh(geo('ring',()=>new T.TorusGeometry(.40,.045,8,24)),mat('#fff0a1'));ring.rotation.x=-Math.PI/2;ring.position.y=.035;ring.visible=false;p.add(ring);p.userData.ring=ring;group.add(p);row.push(p)}pieces.push(row)}
let current=null,player=-1,frame=0,diceFrame=0,initialized=false,disposed=false,gesture=null,throwDir=new T.Vector2(.6,-.8);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const die=new T.Group();group.add(die);die.position.set(0,.77,0);
const pipPatterns={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[-1,1],[1,-1],[1,1]],5:[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]};
const faceNormals={1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1],3:[1,0,0],4:[-1,0,0]};
// Each face has real openings and recessed bowl geometry; no protruding pip spheres.
const half=.44,radius=.076,depth=.046,segments=24;
const ivory=mat('#fff8df'),bowlMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide});mats.set('pip-bowl',bowlMat);
function makeBowl(){
 const vertices=[],colors=[],indices=[];const rings=7;
 for(let k=0;k<=rings;k++){const t=k/rings,rr=radius*(1-t*.999),z=-depth*Math.sqrt(Math.max(0,1-(rr/radius)**2)),color=new T.Color().lerpColors(new T.Color('#6d5a45'),new T.Color('#211b18'),Math.min(1,t*2.4));
  for(let j=0;j<segments;j++){const a=j/segments*Math.PI*2;vertices.push(Math.cos(a)*rr,Math.sin(a)*rr,z);colors.push(color.r,color.g,color.b)}}
 for(let k=0;k<rings;k++)for(let j=0;j<segments;j++){const a=k*segments+j,b=k*segments+(j+1)%segments,c=(k+1)*segments+j,d=(k+1)*segments+(j+1)%segments;indices.push(a,b,d,a,d,c)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry
}
const bowlGeo=geo('recessed-pip',makeBowl);
for(const [value,normal] of Object.entries(faceNormals)){
 const n=new T.Vector3(...normal),u=new T.Vector3().crossVectors(Math.abs(n.y)>.9?new T.Vector3(0,0,1):new T.Vector3(0,1,0),n).normalize(),v=new T.Vector3().crossVectors(n,u);
 const side=new T.Group();side.position.copy(n.clone().multiplyScalar(half));side.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,n));die.add(side);
 const shape=new T.Shape();shape.moveTo(-half,-half);shape.lineTo(half,-half);shape.lineTo(half,half);shape.lineTo(-half,half);shape.closePath();
 for(const [x,y] of pipPatterns[value]){const px=x*.245,py=y*.245,hole=new T.Path();hole.absarc(px,py,radius,0,Math.PI*2,true);shape.holes.push(hole);const bowl=new T.Mesh(bowlGeo,bowlMat);bowl.position.set(px,py,0);side.add(bowl)}
 const face=new T.Mesh(geo('die-face-'+value,()=>new T.ShapeGeometry(shape,segments)),ivory);side.add(face);
}

function faceUp(value){return new T.Quaternion().setFromUnitVectors(new T.Vector3(...faceNormals[value]),new T.Vector3(0,1,0))}
die.quaternion.copy(faceUp(hero?5:1));die.visible=hero;
function animateDice(value){cancelAnimationFrame(diceFrame);diceFrame=0;die.visible=true;const end=faceUp(value);if(reduced){die.position.set(0,.77,0);die.quaternion.copy(end);draw();return}
 const dir=throwDir.clone().normalize(),start=performance.now(),duration=1850;const fromHint=$('hint').textContent;$('room').classList.add('rolling-dice');$('hint').textContent='Zar yuvarlanıyor…';
 function step(now){if(disposed)return;const t=Math.min(1,(now-start)/duration),q=Math.min(1,t/.83);
  if(q<1){const travel=Math.sin(Math.PI*q)*1.9;die.position.set(dir.x*travel,.77+Math.abs(Math.sin(q*Math.PI*3))*1.25*(1-q),dir.y*travel);die.quaternion.setFromEuler(new T.Euler(q*15,q*9,q*11));if(q>.7)die.quaternion.slerp(end,(q-.7)/.3)}
  else{die.position.set(0,.77,0);die.quaternion.copy(end);$('hint').textContent='Gelen zar: '+value}
  draw();if(t<1)diceFrame=requestAnimationFrame(step);else{diceFrame=0;$('room').classList.remove('rolling-dice');$('hint').textContent=fromHint;draw()}
 }diceFrame=requestAnimationFrame(step)
}
function draw(){if(!disposed)renderer.render(scene,camera)}
function setGame(g,count=4,me=-1,players=[]){
 paintPlayers(g,players,me);
 const previous=current;current=g?JSON.parse(JSON.stringify(g)):null;player=me;cancelAnimationFrame(frame);frame=0;if(!hero){if(!g||g.rollCount===0){cancelAnimationFrame(diceFrame);diceFrame=0;die.visible=!!g;die.position.set(0,.77,0);die.quaternion.copy(faceUp(1));el.classList.remove('dice-in-flight');$('room').classList.remove('rolling-dice')}else{die.visible=true;if(g.rollCount>0&&g.rollCount!==previous?.rollCount)animateDice(g.lastRoll);else if(!diceFrame)die.quaternion.copy(faceUp(g.lastRoll||1));}}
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
function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const a=w/h,k=hero?7.9:6.75+2.1*Math.abs(Math.sin(2*yaw));camera.left=-k*Math.max(1,a);camera.right=-camera.left;camera.top=k*Math.max(1,1/a);camera.bottom=-camera.top;camera.updateProjectionMatrix();draw()}

const canvas=renderer.domElement;
function canRoll(){return !hero&&!frame&&!diceFrame&&current&&current.winner===null&&current.turn===player&&current.dice===null&&onRoll}
function rayAt(e){const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);return ray}
function changeCamera(dx,dy){yaw-=dx*.008;elevation=T.MathUtils.clamp(elevation+dy*.007,.57,1.48);orient();orientPlaques();resize()}
canvas.addEventListener('contextmenu',e=>{if(!hero)e.preventDefault()});
canvas.addEventListener('pointerdown',e=>{if(hero||!e.isPrimary)return;const ray=rayAt(e),isDie=die.visible&&ray.intersectObject(die,true).length>0;
 gesture={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,id:e.pointerId,roll:canRoll()&&isDie&&e.button===0,moved:false};
 try{canvas.setPointerCapture(e.pointerId)}catch{}});
canvas.addEventListener('pointermove',e=>{if(!gesture||e.pointerId!==gesture.id)return;const dx=e.clientX-gesture.lastX,dy=e.clientY-gesture.lastY;gesture.lastX=e.clientX;gesture.lastY=e.clientY;if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)gesture.moved=true;if(gesture.moved&&!gesture.roll)changeCamera(dx,dy)});
canvas.addEventListener('pointercancel',()=>{gesture=null});
canvas.addEventListener('pointerup',e=>{
 if(hero||!gesture||e.pointerId!==gesture.id)return;const g=gesture,dx=e.clientX-g.x,dy=e.clientY-g.y;gesture=null;
 if(g.roll&&Math.hypot(dx,dy)>20&&canRoll()){const sx=dx*Math.cos(yaw)+dy*Math.sin(yaw),sz=-dx*Math.sin(yaw)+dy*Math.cos(yaw);throwDir.set(sx,sz).normalize();onRoll();return}
 if(g.moved||frame||diceFrame||!current||current.winner!==null||current.turn!==player||!onMove)return;
 const hit=rayAt(e).intersectObjects(pieces[player].filter(p=>p.visible),true)[0];if(hit&&legal(current).includes(hit.object.parent.userData.index))onMove(hit.object.parent.userData.index)
});
if(!hero){canvas.tabIndex=0;canvas.setAttribute('aria-label','Kızma Birader masası. Zarı kaydırarak at. Boş alanda sürükleyerek kamera açısını değiştir.');canvas.addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='Enter')&&canRoll()){e.preventDefault();onRoll()}else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();changeCamera(e.code==='ArrowLeft'?-22:e.code==='ArrowRight'?22:0,e.code==='ArrowUp'?22:e.code==='ArrowDown'?-22:0)}})}
const observer=new ResizeObserver(resize);observer.observe(el);setGame(null);resize();return {setGame,busy:()=>!!(frame||diceFrame),dispose(){disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(diceFrame);el.classList.remove('dice-in-flight');$('room').classList.remove('rolling-dice');observer.disconnect();geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove()}}}
try{makeScene($('hero-art'),true)}catch{$('hero-art').textContent='♟ ⚄ ♟';$('hero-art').style.cssText+=';display:grid;place-items:center;font-size:60px;color:#547c5f'}
