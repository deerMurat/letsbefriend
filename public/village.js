
import * as T from '/three.js';
import {ROLE_NAMES} from '/shared/vampire.js';
const $=id=>document.getElementById(id);
const phaseNames={reveal:'Gizli roller',night:'Gece',discussion:'Gündüz · Tartışma',vote:'Gündüz · Oylama',end:'Oyun bitti'};
const descriptions={vampire:'Gece köylülerden birini seç. Vampirler sayıca üstün veya eşit olursa kazanır.',villager:'Gündüz arkadaşlarınla konuş, vampirleri bul ve oyla ele.',doctor:'Her gece bir kişiyi koru. Kendini de seçebilirsin.',seer:'Her gece bir oyuncunun vampir olup olmadığını öğren.'};
function element(tag,txt,cls){const e=document.createElement(tag);e.textContent=txt;if(cls)e.className=cls;return e}
function btn(txt,fn,disabled=false,cls='primary'){const b=element('button',txt,cls);b.disabled=disabled;b.onclick=fn;return b}
let showRole=false,lastKey='';
export function renderVampire(room,you,send){
 const me=room.players.findIndex(p=>p.id===you),host=room.host===you,g=room.game;
 const key=room.code+':'+you+':'+(g?.phase??'lobby')+':'+(g?.round??0);
 if(key!==lastKey){showRole=false;lastKey=key}
 $('room-code').textContent='Masa kodu: '+room.code+' · '+room.players.length+'/12';
 $('players').replaceChildren();room.players.forEach((p,i)=>{
  const row=element('div','', 'player'+(g&&!g.alive[i]?' eliminated':''));
  row.append(element('span',g&&!g.alive[i]?'×':'●','villager-dot'),element('span',p.name+(i===me?' (sen)':'')),
   element('small',g?(g.roles?ROLE_NAMES[g.roles[i]]:g.alive[i]?'Hayatta':'Elendi'):p.ready?'Hazır':'Bekliyor'));
  $('players').append(row);
 });
 const a=$('actions');a.replaceChildren();
 if(!g){
  $('hint').textContent='Köy meydanı · 5–12 oyuncu';
  $('log').textContent='Herkes kendi cihazından katılsın. Konuşmalar yüz yüze; roller ve seçimler gizli.';
  a.append(btn(room.players[me]?.ready?'Hazır değilim':'Hazırım',()=>send({type:'ready'})));
  if(host)a.append(btn('Geceyi başlat',()=>send({type:'start'}),room.players.length<5||!room.players.every(p=>p.ready),'secondary'));
  return;
 }
 $('hint').textContent=phaseNames[g.phase]+' · '+g.round+'. tur';
 const history=g.history.at(-1);
 $('log').textContent=history?(history.phase==='night'?'Gece sonucu: ':'Oylama sonucu: ')+(history.eliminated===null?'Kimse elenmedi.':room.players[history.eliminated].name+' elendi.'):'Roller gizlice dağıtıldı.';
 if(g.phase==='end'){
  a.append(element('h3',g.winner==='vampires'?'Vampirler kazandı!':'Köylüler kazandı!','village-result'));
  if(host)a.append(btn('Yeni oyun',()=>send({type:'reset'})));
  return;
 }
 const card=element('div','','role-card');
 card.append(element('small','KİŞİSEL ROL · SADECE SEN'));
 if(showRole){
  card.append(element('h3',ROLE_NAMES[g.role]),element('p',descriptions[g.role]));
  if(g.allies.length)card.append(element('p','Diğer vampirler: '+g.allies.map(i=>room.players[i].name).join(', ')));
  if(g.insights.length)for(const insight of g.insights)card.append(element('p',insight.round+'. gece: '+room.players[insight.target].name+' — '+(insight.isVampire?'Vampir':'Vampir değil')));
 }
 card.append(btn(showRole?'Rolümü gizle':'Rolümü göster',()=>{showRole=!showRole;renderVampire(room,you,send)},false,'secondary'));
 a.append(card);
 if(g.phase==='reveal'){
  a.append(element('p',g.confirmCount+'/'+room.players.length+' oyuncu rolünü onayladı.'));
  a.append(btn(g.confirmed?'Diğer oyuncular bekleniyor':'Rolümü öğrendim',()=>send({type:'confirm-role'}),g.confirmed||!showRole));
 }else if(g.phase==='discussion'){
  a.append(element('p','Yüz yüze tartışın. Hazır olduğunuzda ev sahibi oylamayı açar.'));
  if(host)a.append(btn('Oylamayı aç',()=>send({type:'open-vote'})));
 }else if(!g.alive[me]){
  a.append(element('p','Elendin. Oyunu izleyebilirsin, oy kullanamazsın.'));
 }else if(g.submitted){
  a.append(element('p','Seçimin alındı. Diğer oyuncular bekleniyor.'));
 }else if(g.targets.length){
  const night=g.phase==='night';
  a.append(element('p',night?'Gizli gece seçimini yap.':'Kimi köyden uzaklaştırmak istiyorsun?'));
  const box=element('div','','vote-grid');
  for(const target of g.targets)box.append(btn(room.players[target].name,()=>{if(confirm(room.players[target].name+' seçilsin mi?'))send({type:night?'night-action':'vote',target})},false,'secondary'));
  a.append(box);
 }else a.append(element('p','Geceyi bekle. Diğer roller görevlerini yapıyor.'));
 if(host)a.append(btn('Masayı sıfırla',()=>{if(confirm('Oyun sıfırlansın mı?'))send({type:'reset'})},false,'secondary'));
}
export function makeVillage(el){
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;el.replaceChildren(renderer.domElement);
 const camera=new T.OrthographicCamera(-12,12,12,-12,.1,100);camera.position.set(17,23,19);camera.lookAt(0,0,0);
 const sky=new T.HemisphereLight(0x9db8ef,0x3f3732,1.3),sun=new T.DirectionalLight(0xe9c18b,2);sun.position.set(-7,13,8);scene.add(sky,sun);
 const geometries=[],materials=[];const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.83,...extra});materials.push(m);return m};
 const grass=mat(0x55765a),stone=mat(0xa2a09a),wood=mat(0x79614d),wall=mat(0xe0c6a4),roof=mat(0x7b4650),pine=mat(0x365a4e),windowMat=mat(0xffce6e,{emissive:0xf9a94c,emissiveIntensity:.8}),flame=mat(0xff9c42,{emissive:0xff691f,emissiveIntensity:1.8});
 function mesh(geo,m,x,y,z){geometries.push(geo);const o=new T.Mesh(geo,m);o.position.set(x,y,z);scene.add(o);return o}
 const box=(w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
 mesh(new T.CylinderGeometry(9.5,9.8,.65,48),grass,0,-.45,0);mesh(new T.CylinderGeometry(3.8,3.8,.12,32),stone,0,-.05,0);
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7,x=Math.cos(a)*6.3,z=Math.sin(a)*6.3;
  const h=box(2.1,1.8,2.0,wall,x,.9,z);h.rotation.y=-a;
  const r=mesh(new T.ConeGeometry(1.65,1.35,4),roof,x,2.48,z);r.rotation.y=-a+Math.PI/4;
  const door=box(.58,1.05,.10,wood,x-Math.cos(a)*1.05,.55,z-Math.sin(a)*1.05);door.rotation.y=Math.PI/2-a;
  const w=box(.38,.42,.12,windowMat,x-Math.cos(a)*1.09-Math.sin(a)*.52,1.22,z-Math.sin(a)*1.09+Math.cos(a)*.52);w.rotation.y=Math.PI/2-a;
 }
 for(let i=0;i<10;i++){const a=(i+.45)*Math.PI*2/10,x=Math.cos(a)*8.6,z=Math.sin(a)*8.6;mesh(new T.CylinderGeometry(.12,.2,.9,8),wood,x,.42,z);mesh(new T.ConeGeometry(.77,1.75,7),pine,x,1.45,z);mesh(new T.ConeGeometry(.57,1.4,7),pine,x,2.12,z)}
 for(let i=0;i<10;i++){const a=i*Math.PI*2/10;mesh(new T.DodecahedronGeometry(.35,0),stone,Math.cos(a)*1.07,.15,Math.sin(a)*1.07)}
 for(let i=0;i<3;i++){const log=box(1.5,.18,.24,wood,0,.24,0);log.rotation.y=i*Math.PI/3}
 mesh(new T.ConeGeometry(.65,1.4,7),flame,0,.92,0);const firelight=new T.PointLight(0xff9d43,12,8,2);firelight.position.set(0,1.5,0);scene.add(firelight);
 function draw(){renderer.render(scene,camera)}
 function update(phase){const night=phase==='night'||phase==='reveal'||phase==='lobby';scene.background=new T.Color(night?0x20283e:0xc5d9c8);sky.intensity=night?.75:2.2;sun.intensity=night?.65:2.4;windowMat.emissiveIntensity=night?1.1:.05;firelight.intensity=night?14:2;draw()}
 function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const a=w/h,k=10.8;camera.left=-k*Math.max(1,a);camera.right=-camera.left;camera.top=k*Math.max(1,1/a);camera.bottom=-camera.top;camera.updateProjectionMatrix();draw()}
 const observer=new ResizeObserver(resize);observer.observe(el);resize();update('lobby');
 return {update,dispose(){observer.disconnect();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove()}};
}
