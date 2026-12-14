
import * as T from '/three.js';
import {COLORS,COLOR_NAMES,isOkey,natural,meldInfo,suggestMelds,canExtend} from '/shared/okey101.js';
const INK={red:'#ba253c',yellow:'#b17c0e',blue:'#175cb3',black:'#242832',fake:'#663a8e'};
const clamp=T.MathUtils.clamp;
let audio=null;
export function unlock101(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function sound(type){if(!audio||audio.state!=='running')return;const notes=type==='finish'?[440,554,659,880]:type==='open'?[392,523,659]:type==='turn'?[523,783]:[210,150];notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.065;o.type=type==='turn'||type==='finish'?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.18)})}
function texture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function rounded(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function tileTexture(t,o){return texture(192,256,(c,w,h)=>{
 const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#fffdf3');grad.addColorStop(1,'#e9dcc0');c.fillStyle=grad;rounded(c,2,2,w-4,h-4,16);c.fill();c.strokeStyle='#d3c4a4';c.lineWidth=3;rounded(c,7,7,w-14,h-14,13);c.stroke();
 if(!t){c.fillStyle='#94785b';rounded(c,20,20,w-40,h-40,12);c.fill();c.strokeStyle='#ddc49a';c.lineWidth=3;c.stroke();c.fillStyle='#e9d2a9';c.font='bold 55px serif';c.textAlign='center';c.fillText('✳',96,150);return}
 const fake=t.color==='fake',joker=isOkey(t,o),v=natural(t,o);c.fillStyle=INK[t.color]||'#663a8e';c.textAlign='center';c.textBaseline='middle';c.font='900 '+(fake?95:v.n>9?123:140)+'px system-ui,sans-serif';c.fillText(fake?'✳':String(v.n),96,106);
 c.beginPath();c.arc(96,186,10,0,Math.PI*2);c.fill();if(fake||joker){c.font='bold 19px system-ui';c.fillText(fake?'SAHTE':'OKEY',96,221)}else{c.fillStyle='#d5c7ae';c.fillRect(39,222,114,2)}
 })}
function plaqueTexture(a,b,bg){return texture(512,152,(c,w,h)=>{c.fillStyle=bg;rounded(c,3,3,w-6,h-6,22);c.fill();c.strokeStyle='#e9d6a970';c.lineWidth=4;c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff4dc';let n=46;c.font='800 '+n+'px system-ui';while(c.measureText(a).width>472&&n>18)c.font='800 '+(--n)+'px system-ui';c.fillText(a,256,b?51:76);if(b){c.font='700 25px system-ui';c.fillStyle='#e8dfca';c.fillText(b,256,111,475)}})}
export function make101Table(el,dispatch,notify){
 const scene=new T.Scene();scene.background=new T.Color('#101d29');const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','101 Okey masası. Taşa dokun veya sürükle.');el.replaceChildren(renderer.domElement);
 const cam=new T.OrthographicCamera(-7,7,7,-7,.1,90);let yaw=0,elev=1.22,stretch=1;
 const key=new T.DirectionalLight('#ffebd3',2.4);key.position.set(-6,12,7);scene.add(key,new T.HemisphereLight('#eaf7ff','#544335',1.75));const fill=new T.PointLight('#6bc8b4',9,20,2);fill.position.set(4,4,-4);scene.add(fill);
 const table=new T.Group(),racks=new T.Group(),hand=new T.Group(),publicTiles=new T.Group(),labels=new T.Group(),fx=new T.Group();scene.add(table,racks,hand,publicTiles,labels,fx);
 const geos=new Map(),mats=new Map(),texs=new Map();let v=null,players=[],me=0,order=[],selected=[],staged=[],stageMode='series',page=0,drag=null,gesture=null,frame=0,lock=0,disposed=false,lastReady=false;
 const geo=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
 const mat=(c)=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));return mats.get(c)};
 function box(w,h,d,x,y,z,c,parent){const m=new T.Mesh(geo('box'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),mat(c));m.position.set(x,y,z);parent.add(m);return m}
 function cylinder(r,h,x,y,z,c,parent){const m=new T.Mesh(geo('cy'+[r,h],()=>new T.CylinderGeometry(r,r,h,64)),mat(c));m.position.set(x,y,z);parent.add(m);return m}
 const felt=texture(256,256,(c,w,h)=>{c.fillStyle='#1b554d';c.fillRect(0,0,w,h);let n=31;for(let i=0;i<13000;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;const x=n%w;n=(Math.imul(n,1664525)+1013904223)>>>0;c.fillStyle=i%2?'#ffffff0c':'#00000016';c.fillRect(x,n%h,2,1)}});felt.wrapS=felt.wrapT=T.RepeatWrapping;felt.repeat.set(4,4);texs.set('felt',felt);
 const top=box(12.3,.15,11.7,0,-.02,0,'#1b554d',table);top.material=new T.MeshStandardMaterial({map:felt,roughness:1});mats.set('felt',top.material);
 const wood=texture(256,128,(c,w,h)=>{c.fillStyle='#66402c';c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.strokeStyle=i%2?'#a8764555':'#261a1444';c.lineWidth=1+(i%3)*.3;c.beginPath();c.moveTo(0,i*2);c.bezierCurveTo(80,i*2+4,190,i*2-4,w,i*2);c.stroke()}});texs.set('wood',wood);const wm=new T.MeshStandardMaterial({map:wood,roughness:.55});mats.set('wood',wm);
 const base=box(12.85,.48,12.15,0,-.35,0,'#66402c',table);base.material=wm;
 for(const z of [-5.95,5.95]){box(12.8,.16,.12,0,.03,z,'#d5ad71',table);box(12.8,.23,.26,0,.03,z*.97,'#7b4d31',table).material=wm}
 for(const x of [-6.3,6.3]){box(.12,.16,11.8,x,.03,0,'#d5ad71',table);box(.26,.23,11.8,x*.97,.03,0,'#7b4d31',table).material=wm}
 const bodyGeo=geo('tile-body',()=>{const sh=new T.Shape(),x=.36,z=.50,r=.055;sh.moveTo(-x+r,-z);sh.lineTo(x-r,-z);sh.quadraticCurveTo(x,-z,x,-z+r);sh.lineTo(x,z-r);sh.quadraticCurveTo(x,z,x-r,z);sh.lineTo(-x+r,z);sh.quadraticCurveTo(-x,z,-x,z-r);sh.lineTo(-x,-z+r);sh.quadraticCurveTo(-x,-z,-x+r,-z);const g=new T.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2,steps:1,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,-.065,0);return g});
 const faceGeo=geo('tile-face',()=>new T.PlaneGeometry(.73,1.01));
 function tile(t,kind='public',scale=1){const key=t?t.color+t.n+':'+v.okey.color+v.okey.n:'back';if(!texs.has(key))texs.set(key,tileTexture(t,v.okey));if(!mats.has('face'+key))mats.set('face'+key,new T.MeshBasicMaterial({map:texs.get(key),transparent:true}));
 const g=new T.Group(),b=new T.Mesh(bodyGeo,mat('#e4d2ad')),face=new T.Mesh(faceGeo,mats.get('face'+key));face.rotation.x=-Math.PI/2;face.position.y=.083;g.add(b,face);g.scale.setScalar(scale);g.userData={kind,id:t?.id,tile:t};return g}
 function plaque(a,b,bg,x,z,w,action=null,parent=labels){const t=plaqueTexture(a,b,bg),m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),obj=new T.Mesh(geo('label'+w,()=>new T.PlaneGeometry(w,w*.297)),m);obj.rotation.x=-Math.PI/2;obj.position.set(x,.18,z);obj.userData={kind:'action',action,ephemeral:true};parent.add(obj);return obj}
 function clear(parent){for(const c of parent.children)if(c.userData.ephemeral){c.material.map?.dispose();c.material.dispose()}parent.clear()}
 function seat(i,r=4.8){const a=(i-me+4)%4*Math.PI/2;return {x:Math.sin(a)*r,z:Math.cos(a)*r*stretch}}
 function rackPos(index){return {x:(index%11-5)*.91,z:(3.66+Math.floor(index/11)*1.13)*stretch}}
 function syncOrder(){const ids=new Set(v.hand.map(t=>t.id));order=order.filter(id=>ids.has(id));for(const t of v.hand)if(!order.includes(t.id))order.push(t.id)}
 function status(){if(v.phase==='end')return v.done?'MAÇ TAMAMLANDI':'EL TAMAMLANDI';if(v.turn!==me)return players[v.turn].name+' OYNUYOR';if(busy())return 'SIRA SANA GEÇİYOR';return v.phase==='draw'?'SIRA SENDE • TAŞ ÇEK':'SIRA SENDE • TAŞ AT / AÇ'}
 function ready(){return v&&v.turn===me&&v.phase!=='end'&&!busy()}
 function selectedTiles(){return selected.map(id=>v.hand.find(t=>t.id===id)).filter(Boolean)}
 function stageScore(){return staged.reduce((n,a)=>n+(meldInfo(a.map(id=>v.hand.find(t=>t.id===id)).filter(Boolean),v.okey,stageMode)?.score||0),0)}
 function draw(){if(!disposed)renderer.render(scene,cam)}
 function rebuild(){
 if(!v)return;clear(racks);clear(hand);clear(publicTiles);clear(labels);table.scale.z=stretch;syncOrder();
 const my=v.turn===me&&v.phase!=='end',active=ready();const held=new Set(staged.flat());
 for(let i=0;i<4;i++){const p=seat(i,i===me?5.65:5.25),on=v.turn===i&&v.phase!=='end';
 if(i!==me){const a=(i-me+4)%4*Math.PI/2,rack=box(4.1,.24,1.0,p.x,.13,p.z,'#75492d',racks);rack.rotation.y=a;rack.material=wm;for(let j=0;j<Math.min(11,v.counts[i]);j++){const b=tile(null,'back',.44);b.position.set(p.x+Math.cos(a)*(j-5)*.35,.32,p.z-Math.sin(a)*(j-5)*.35);b.rotation.y=a;racks.add(b)}}
 const plate=plaque(players[i].name+(i===me?' · Sen':''),v.scores[i]+' PUAN • '+(v.opened[i]?(v.opened[i]==='pairs'?'ÇİFT':'AÇIK'):v.counts[i]+' TAŞ'),on?'#176a53':'#30434b',i===me?0:p.x,i===me?5.65*stretch:(i===((me+1)%4)||i===((me+3)%4)?p.z-1.05:p.z-.85),2.55);plate.position.y=.23;
 const d=v.discards[i];if(d){const dp=seat(i,3.0),obj=tile(d,i===(me+3)%4?'side':'discard',.77);obj.position.set(dp.x,.22,dp.z);publicTiles.add(obj)}
 }
 for(let row=0;row<2;row++){box(10.65,.22,1.05*stretch,0,.10,(3.66+row*1.13)*stretch,'#a16a39',racks).material=wm;box(10.8,.12,.13,0,.25,(4.16+row*1.13)*stretch,'#d3a66c',racks)}
 order.forEach((id,index)=>{const t=v.hand.find(t=>t.id===id),pos=rackPos(index),obj=tile(t,'hand',1.10);obj.position.set(pos.x,.34,pos.z);obj.userData.home=obj.position.clone();obj.userData.slot=index;hand.add(obj);
 if(selected.includes(id)||held.has(id)){const marker=box(.84,.026,1.12,0,-.10,0,held.has(id)?'#e6af44':'#72e5af',obj);marker.raycast=()=>{};obj.position.y+=.28}
 });
 const indicator=tile(v.indicator,'indicator',.83);indicator.position.set(-1.3,.18,-2.0*stretch);publicTiles.add(indicator);
 plaque('GÖSTERGE',COLOR_NAMES[v.okey.color]+' '+v.okey.n+' OKEY','#34515a',-1.3,-2.72*stretch,2.2);
 for(let i=0;i<Math.min(5,Math.max(1,Math.ceil(v.stock/4)));i++){const obj=tile(null,'stock',.9);obj.position.set(1.3,.18+i*.16,-2.0*stretch);publicTiles.add(obj)}
 plaque('TAŞ ÇEK',v.stock+' kaldı',active&&v.phase==='draw'?'#167659':'#34515a',1.3,-2.72*stretch,2.0,{type:'draw-101'});
 const available=v.discards[(me+3)%4];if(available&&my&&v.phase==='draw')plaque('YANDAN AL','Aç / işle veya iade','#936c38',-4.45,1.1*stretch,2.1,{type:'side-101'});
 const count=6,maxPage=Math.max(0,Math.ceil(v.melds.length/count)-1);page=clamp(page,0,maxPage);
 v.melds.slice(page*count,page*count+count).forEach((m,j)=>{const z=(-1.05+Math.floor(j/2)*.90)*stretch,x=j%2===0?-3.1:3.1,scale=Math.min(.72,5.0/(m.tiles.length*.76));const width=m.tiles.length*.76*scale;
 const bg=box(Math.max(1,width+.19),.025,.76*scale+.18,x,.08,z,'#366d60',publicTiles);bg.userData={kind:'meld',index:page*count+j};
 m.tiles.forEach((t,k)=>{const obj=tile(t,'meld',scale);obj.userData.index=page*count+j;obj.position.set(x+(k-(m.tiles.length-1)/2)*.76*scale,.17,z);publicTiles.add(obj)})});
 if(maxPage>0){plaque('‹','', '#34515a',-5.5,-1.7*stretch,.65,{type:'page',delta:-1});plaque((page+1)+'/'+(maxPage+1),'PERLER','#34515a',0,-1.35*stretch,1.1);plaque('›','','#34515a',5.5,-1.7*stretch,.65,{type:'page',delta:1})}
 if(!v.melds.length)plaque('PER ALANI','Açılan taşlar burada','#254c48',0,-.1*stretch,3.0);
 const title=status();plaque(title,active?(v.phase==='draw'?'Desteden veya yandan':'Per aç, işle veya yana at'):'',active?'#14684c':'#35464d',0,2.60*stretch,4.8);
 if(v.phase==='end'){plaque(v.winner===null?'DESTE BİTTİ':players[v.winner].name+' BİTTİ',v.done?'Maç sonucu':'El '+v.round+' / '+v.rounds,'#996e30',0,-.8*stretch,4.3);v.scores.forEach((score,i)=>plaque(players[i].name+'  '+score,(v.roundScores[i]>=0?'+':'')+v.roundScores[i]+' bu el','#45564f',i%2?2.5:-2.5,(.25+Math.floor(i/2)*.8)*stretch,3.5))}
 else if(my&&v.phase==='discard'){
 plaque('TAŞ AT','Seç / sürükle','#8c5738',4.65,2.40*stretch,2.0,{type:'discard-selected'});
 if(v.side)plaque('İADE','Yandaki taş','#805b36',-4.55,2.4*stretch,1.9,{type:'return-101'});
 }
 el.dataset.turn=active?'ready':'waiting';const hint=document.getElementById('hint');if(hint&&v.phase!=='end')hint.textContent=title+(active?(v.phase==='draw'?' • Desteye dokun':' • Taşlarını seç veya sürükle'):'');draw()
 }
 function fit(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;stretch=Math.min(1.55,Math.max(1,h/w*.83));renderer.setSize(w,h,false);const a=w/h,half=6.75+Math.abs(yaw)*2.5,vert=6.3*stretch;cam.left=-Math.max(half,vert*a);cam.right=-cam.left;cam.top=Math.max(vert,half/a);cam.bottom=-cam.top;cam.updateProjectionMatrix();orient();if(v&&!busy())rebuild();else draw()}
 function orient(){const r=28;cam.position.set(r*Math.cos(elev)*Math.sin(yaw),r*Math.sin(elev),r*Math.cos(elev)*Math.cos(yaw));cam.lookAt(0,0,0)}
 function busy(){return performance.now()<lock}
 function send(m){if(!ready())return;dispatch(m)}
 function updateControls(){notify?.({selected:selected.length,staged:staged.length,score:stageScore(),mode:stageMode,preview:staged.map(g=>g.map(id=>v.hand.find(t=>t.id===id)).filter(Boolean).map(t=>t.color==='fake'?'✳':t.n).join('–')).join(' | ')})}
 function select(id){if(staged.flat().includes(id))return;if(selected.includes(id))selected=selected.filter(x=>x!==id);else selected.push(id);rebuild();updateControls()}
 function stage(mode){if(!ready()||v.phase!=='discard')return;const a=selectedTiles(),info=meldInfo(a,v.okey,mode);if(!info){notify?.({error:'Geçerli '+(mode==='pairs'?'çift':'per')+' seç.'});return}if(staged.length&&stageMode!==mode){notify?.({error:'Önce mevcut perleri temizle.'});return}stageMode=mode;staged.push([...selected]);selected=[];rebuild();updateControls()}
 function submit(mode=stageMode){if(!ready()||v.phase!=='discard')return;if(!staged.length){notify?.({error:'Önce per seç veya öneri al.'});return}send({type:'open-101',groups:staged.map(g=>[...g]),mode})}
 function suggest(mode){if(!ready()||v.phase!=='discard')return;const plan=suggestMelds(v.hand,v.okey,mode,v.side?.tile.id??null);stageMode=mode;staged=plan.groups;selected=[];const ids=staged.flat();order=[...ids,...order.filter(id=>!ids.includes(id))];rebuild();updateControls()}
 function sort(mode){if(!v)return;const h=v.hand,cmp=(a,b)=>{const x=natural(a,v.okey),y=natural(b,v.okey);return mode==='number'?x.n-y.n||COLORS.indexOf(x.color)-COLORS.indexOf(y.color):COLORS.indexOf(x.color)-COLORS.indexOf(y.color)||x.n-y.n};order=[...h].sort(cmp).map(t=>t.id);rebuild();updateControls()}
 function action(m){unlock101();if(m.type==='page'){page+=m.delta;rebuild();return}if(m.type==='sort'){sort(m.mode);return}if(m.type==='stage'){stage(m.mode);return}if(m.type==='suggest'){suggest(m.mode);return}if(m.type==='submit'){submit();return}if(m.type==='clear'){staged=[];selected=[];rebuild();updateControls();return}if(m.type==='discard-selected'){if(selected.length===1)send({type:'discard-101',id:selected[0]});else notify?.({error:'Atmak için tek taş seç.'});return}send(m)}
 function rayAt(e){const r=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),cam);return ray}
 function hit(e,exclude=null){const h=rayAt(e).intersectObjects([hand,publicTiles,labels],true);for(const x of h){let obj=x.object;while(obj&&!obj.userData.kind)obj=obj.parent;if(obj?.userData.kind&&obj!==exclude&&obj.visible)return obj}return null}
 const plane=new T.Plane(new T.Vector3(0,1,0),-.4),tmp=new T.Vector3(),canvas=renderer.domElement;
 canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||!v)return;unlock101();const h=hit(e);gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,hit:h,moved:false};if(h?.userData.kind==='hand'&&!staged.flat().includes(h.userData.id)){drag=h;drag.position.y=.7;draw()}try{canvas.setPointerCapture(e.pointerId)}catch{}});
 canvas.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.lx,dy=e.clientY-gesture.ly;gesture.lx=e.clientX;gesture.ly=e.clientY;if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7)gesture.moved=true;
 if(drag&&gesture.moved){if(rayAt(e).ray.intersectPlane(plane,tmp)){drag.position.set(clamp(tmp.x,-6,6),.7,clamp(tmp.z,-6*stretch,6*stretch));draw()}}else if(gesture.moved&&!gesture.hit){yaw=clamp(yaw-dx*.005,-.35,.35);elev=clamp(elev+dy*.005,1.0,1.48);orient();draw()}});
 canvas.addEventListener('pointercancel',()=>{gesture=null;drag=null;rebuild()});
 canvas.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;const q=gesture;gesture=null;
 if(drag){const d=drag,id=d.userData.id,pos=d.position.clone();drag=null;
 if(!q.moved){select(id);return}
 const dest=hit(e,d);
 if(ready()&&v.phase==='discard'&&dest?.userData.kind==='meld'){send({type:'extend-101',index:dest.userData.index,id});rebuild();return}
 if(ready()&&v.phase==='discard'&&pos.x>3.5&&Math.abs(pos.z-2.4*stretch)<1.1){send({type:'discard-101',id});rebuild();return}
 if(pos.z>3.0*stretch){const row=clamp(Math.round((pos.z/stretch-3.66)/1.13),0,1),col=clamp(Math.round(pos.x/.91+5),0,10),to=Math.min(order.length-1,row*11+col);order=order.filter(x=>x!==id);order.splice(to,0,id)}
 rebuild();return}
 if(q.moved||!q.hit)return;const h=q.hit.userData;
 if(h.kind==='action'&&h.action)action(h.action);else if(h.kind==='stock')action({type:'draw-101'});else if(h.kind==='side')action({type:'side-101'});else if(h.kind==='meld'&&selected.length===1)send({type:'extend-101',index:h.index,id:selected[0]})
 });
 function animation(event,prev){
 cancelAnimationFrame(frame);clear(fx);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,duration=reduced?100:event.type==='deal'?1100:event.type==='finish'?1700:event.type==='open'?850:520,start=performance.now();lock=start+duration;
 const moved=[],actor=event.actor,p=seat(actor,3.9),from=new T.Vector3(0,.4,0),to=new T.Vector3(p.x,.4,p.z);
 if(event.type==='draw'||event.type==='side'||event.type==='discard'||event.type==='extend'||event.type==='open'){
 const count=event.type==='open'?Math.min(12,event.count):1;
 for(let i=0;i<count;i++){const obj=tile(event.tile||(event.type==='draw'&&actor===me?v.hand.find(t=>!prev?.hand.some(x=>x.id===t.id)):null)||null,'fx',.85);fx.add(obj);moved.push({obj,from:event.type==='draw'?new T.Vector3(1.3,.5,-2*stretch):event.type==='side'?new T.Vector3(-3,.4,0):to.clone(),to:event.type==='draw'||event.type==='side'?to.clone():event.type==='discard'?new T.Vector3(p.x*.75,.3,p.z*.75):new T.Vector3((i%6-2.5)*.8,.3,Math.floor(i/6)*.7)})}}
 if(event.type==='deal'){for(let i=0;i<16;i++){const obj=tile(null,'fx',.55),p=seat(i%4,3.9);fx.add(obj);moved.push({obj,from:new T.Vector3(1.3,.4,-2*stretch),to:new T.Vector3(p.x,.3,p.z)})}}
 if(event.type==='open'||event.type==='finish'){const tag=plaque(event.type==='finish'?'EL BİTTİ':event.mode==='pairs'?'ÇİFT AÇILDI':'PER AÇILDI',event.type==='open'?event.count+' taş':'','#99722d',0,.75*stretch,3.6,null,fx);tag.position.y=.7}
 sound(event.type);
 function tick(now){if(disposed)return;const t=clamp((now-start)/duration,0,1);moved.forEach((m,i)=>{const q=clamp((t-i*.018)/.78,0,1);m.obj.visible=t>=i*.018&&q<1;m.obj.position.lerpVectors(m.from,m.to,q);m.obj.position.y+=Math.sin(Math.PI*q)*1.0;m.obj.rotation.y=Math.sin(Math.PI*q)*.6});draw();if(t<1)frame=requestAnimationFrame(tick);else{frame=0;lock=0;clear(fx);rebuild();const on=ready();if(on&&!lastReady){sound('turn');try{navigator.vibrate?.(35)}catch{}}lastReady=on;updateControls()}}
 frame=requestAnimationFrame(tick)
 }
 function setView(next,p,i){const prev=v,changed=!v||next.seq!==v.seq||next.round!==v.round;v=next;players=p;me=i;if(changed){if(!prev||next.round!==prev.round)order=[];selected=[];staged=[];stageMode=v.opened[me]||'series';lastReady=false;rebuild();animation(v.event,prev);rebuild();updateControls()}else if(!busy()){rebuild();updateControls()}}
 const observer=new ResizeObserver(fit);observer.observe(el);fit();
 return {setView,busy,action,dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();clear(labels);clear(fx);geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());texs.forEach(t=>t.dispose());renderer.dispose();delete el.dataset.turn;canvas.remove()}}
}
