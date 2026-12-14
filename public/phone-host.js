
import {makeRoom} from '/shared/phone-room.js';
const randomInt=(min,max)=>{const range=max-min,limit=4294967296-4294967296%range,a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=limit);return min+a[0]%range};
const prefix='letsbefriend-pwa-v5-';
export function phoneTransport(receive,status){
 let peer=null,guest=null,engine=null,hostId=null,pending=false,epoch=0,timeout=0;const clients=new Map();
 const error=message=>receive({type:'error',message});
 function stop(notify=true){epoch++;clearTimeout(timeout);pending=false;const old=peer;peer=null;guest=null;engine=null;hostId=null;clients.clear();if(old&&!old.destroyed)old.destroy();status('● Telefon modu hazır');if(notify)receive({type:'left'})}
 function push(conn,msg){if(conn.open)try{conn.send(msg)}catch{}}
 function broadcast(){if(!engine)return;for(const id of engine.ids()){const msg=engine.view(id);if(id===hostId)receive(msg);else{const c=clients.get(id);if(c)push(c,msg)}}}
 function accept(c,gen){if(gen!==epoch||!engine){c.close();return}let joined=false;
  c.on('data',m=>{if(gen!==epoch||!engine||!m||typeof m!=='object')return;try{
   if(!joined){if(m.type!=='join')throw Error('Önce masaya katıl.');engine.add(c.peer,m.name);clients.set(c.peer,c);joined=true;broadcast();return}
   if(m.type==='leave'){c.close();return}engine.act(c.peer,m);broadcast();
  }catch(e){push(c,{type:'error',message:e.message});if(!joined)setTimeout(()=>c.close(),500)}});
  const close=()=>{if(gen!==epoch||!engine||!joined||clients.get(c.peer)!==c)return;joined=false;clients.delete(c.peer);engine.remove(c.peer);broadcast();receive({type:'notice',message:'Bir oyuncu ayrıldı.'})};
  c.on('close',close);c.on('error',()=>{close();c.close()});
 }
 function start(m){if(pending||peer){error('Önce mevcut masadan ayrıl.');return}if(typeof globalThis.Peer!=='function'){error('Bağlantı kütüphanesi yüklenemedi. Sayfayı yenile.');return}
  if(m.type==='join'&&!/^\d{6}$/.test(m.code)){error('6 haneli masa kodu gerekli.');return}
  pending=true;const gen=++epoch,code=m.type==='create'?String(randomInt(100000,1000000)):m.code;
  status('● Bağlanıyor…');
  try{peer=m.type==='create'?new globalThis.Peer(prefix+code):new globalThis.Peer()}catch(e){stop(false);error(e.message);return}
  function fail(message){if(gen!==epoch)return;const wasPending=pending;stop(!wasPending);error(message)}
  timeout=setTimeout(()=>fail('Bağlantı kurulamadı. Aynı Wi-Fi ve internet erişimini kontrol et.'),20000);
  peer.on('error',e=>fail(e.type==='peer-unavailable'?'Masa bulunamadı. Kodunu kontrol et.':e.type==='unavailable-id'?'Masa kodu çakıştı. Yeniden oluştur.':'Bağlantı hatası: '+(e.type||e.message)));
  peer.on('disconnected',()=>{if(gen!==epoch||!peer)return;try{peer.reconnect()}catch{fail('Bağlantı kesildi. Yeniden katıl.')}});
  peer.on('connection',c=>{if(m.type==='create')accept(c,gen);else c.close()});
  peer.on('open',id=>{if(gen!==epoch||!pending)return;
   if(m.type==='create'){try{hostId=id;engine=makeRoom(code,m.kind??'ludo',id,m.name,randomInt,{stack:m.stack!==false,rounds:Number(m.rounds)});pending=false;clearTimeout(timeout);status('● Telefon masa sahibi');broadcast()}catch(e){fail(e.message)}return}
   guest=peer.connect(prefix+code,{reliable:true,serialization:'json'});
   guest.on('open',()=>{if(gen===epoch)push(guest,{type:'join',name:m.name})});
   guest.on('data',data=>{if(gen!==epoch||!data||typeof data!=='object')return;if(data.type==='room'){pending=false;clearTimeout(timeout);status('● Telefona bağlı')}receive(data)});
   guest.on('close',()=>fail('Masa sahibi bağlantısı kesildi.'));
   guest.on('error',()=>fail('Telefon bağlantısı kurulamadı.'));
  });
 }
 function send(m){if(m.type==='create'||m.type==='join'){start(m);return}if(m.type==='leave'){if(guest)push(guest,m);stop();return}if(engine){try{engine.act(hostId,m);broadcast()}catch(e){error(e.message)}}else if(guest?.open)push(guest,m);else error('Masaya bağlı değilsin.')}
 status('● Telefon modu hazır');return {send};
}
