
import * as T from '/three.js';
import {COLORS,COLOR_NAMES,LABELS,cardEffectDuration,cardTurnState} from '/shared/cards.js';
const PALETTE={red:'#e52e49',yellow:'#eab62b',green:'#16b58a',blue:'#267eea',wild:'#24243e'};
const FACE={skip:'⊘',reverse:'⇄',draw2:'+2',wild:'✦',draw4:'+4'};
const EFX={skip:{name:'DURDUR!',duration:1050,shape:'shield'},reverse:{name:'YÖN DEĞİŞTİ',duration:1250,shape:'vortex'},draw2:{name:'+2 KART',duration:1350,shape:'stack'},draw4:{name:'+4 KART',duration:1600,shape:'stack'},wild:{name:'RENK DEĞİŞTİ',duration:1400,shape:'rainbow'}};
const clamp=T.MathUtils.clamp;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let audio=null;
function sound(card,combo=1){
 if(!audio||audio.state!=='running')return;
 const n=Number(card?.value),action=EFX[card?.value],root={red:220,yellow:330,green:262,blue:294,wild:392}[card?.color]||196;
 const notes=card?.value==='skip'?[root,root*.64]:card?.value==='reverse'?[root*1.5,root,root*1.5]:card?.value==='draw2'?[root,root*1.5,root*2]:card?.value==='draw4'?[root*.65,root,root*1.25,root*1.5,root*2]:card?.value==='wild'?[root,root*1.33,root*1.67,root*2]:[root*(1+(Number.isFinite(n)?n:0)/12),root*1.5];if(combo>=3)notes.push(root*2.5);if(combo>=5)notes.push(root*3);
 notes.forEach((hz,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.075;o.type=action&&i===0?'triangle':'sine';o.frequency.setValueAtTime(hz*(1+Math.min(combo,5)*.04),t);o.frequency.exponentialRampToValueAtTime(hz*.83,t+.16);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.23);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.24)})
}
export function unlockCardsAudio(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function canvasTexture(w,h,paint,scale=1){const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;const ctx=c.getContext('2d');ctx.scale(scale,scale);paint(ctx,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function turnChime(){if(!audio||audio.state!=='running')return;[523.25,659.25,783.99].forEach((hz,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.09;o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.065,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.27)})}
function cardTexture(card){
 return canvasTexture(256,384,(c,w,h)=>{
  const color=card?PALETTE[card.color]:'#27334d',symbol=card?(FACE[card.value]||card.value):'✳';
  c.fillStyle='#fff8ec';rounded(c,0,0,w,h,19);c.fill();c.fillStyle=color;rounded(c,9,9,w-18,h-18,15);c.fill();
  const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#ffffff28');grad.addColorStop(1,'#00000038');c.fillStyle=grad;rounded(c,9,9,w-18,h-18,15);c.fill();
  c.save();rounded(c,9,9,w-18,h-18,15);c.clip();for(let i=0;i<9;i++){c.strokeStyle='#ffffff0c';c.lineWidth=2;c.beginPath();c.moveTo(-35,30+i*45);c.lineTo(290,-100+i*45);c.stroke()}
  const sheen=c.createLinearGradient(0,0,w,h*.7);sheen.addColorStop(0,'#ffffff36');sheen.addColorStop(.42,'#ffffff00');sheen.addColorStop(.57,'#ffffff18');sheen.addColorStop(1,'#00000012');c.fillStyle=sheen;c.fillRect(0,0,w,h);c.restore();c.strokeStyle='#fff7d7aa';c.lineWidth=2;rounded(c,15,15,w-30,h-30,11);c.stroke();
  c.save();c.translate(w/2,h/2);c.rotate(-.38);c.fillStyle=card?.color==='wild'?'#f8f5f0':'#fff9ef';c.beginPath();c.ellipse(0,0,99,144,0,0,Math.PI*2);c.fill();c.restore();
  if(card?.color==='wild'){for(let k=0;k<4;k++){c.beginPath();c.moveTo(128,192);c.arc(128,192,75,k*Math.PI/2,(k+1)*Math.PI/2);c.closePath();c.fillStyle=PALETTE[COLORS[k]];c.fill()}}
  c.textAlign='center';c.textBaseline='middle';c.font='900 '+(symbol.length>2?66:105)+'px system-ui,sans-serif';c.fillStyle=card?.color==='wild'?'#fff9ed':card?color:'#27334d';if(card?.color==='wild'){c.strokeStyle='#212137';c.lineWidth=11;c.strokeText(symbol,128,190)}c.shadowColor='#1b213040';c.shadowBlur=4;c.shadowOffsetY=4;c.fillText(symbol,128,190);c.shadowBlur=0;c.shadowOffsetY=0;
  c.font='800 41px system-ui,sans-serif';c.fillStyle='#fffdf6';c.fillText(symbol,39,41);c.save();c.translate(218,343);c.rotate(Math.PI);c.fillText(symbol,0,0);c.restore();
  c.font='800 14px system-ui,sans-serif';c.fillStyle=card?.color==='wild'?'#fff':'#27334d';c.fillText(card?(LABELS[card.value]||'RENK'):'LBF • RENK',128,278);
  c.strokeStyle='#fffaf28c';c.lineWidth=2;rounded(c,2,2,w-4,h-4,18);c.stroke();
 },2)
}
function textTexture(title,subtitle,bg,fg='#fff7df',size=47){
 return canvasTexture(512,160,(c,w,h)=>{c.fillStyle=bg;rounded(c,3,3,w-6,h-6,30);c.fill();c.strokeStyle='#ffffff40';c.lineWidth=5;c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;let f=size;c.font='800 '+f+'px system-ui,sans-serif';while(c.measureText(title).width>470&&f>20){f-=2;c.font='800 '+f+'px system-ui,sans-serif'}c.fillText(title,w/2,subtitle?56:80);if(subtitle){c.font='700 27px system-ui,sans-serif';c.fillText(subtitle,w/2,115,470)}})
}
export function makeCardsTable(el,dispatch){
 const scene=new T.Scene();scene.background=new T.Color('#102335');scene.fog=new T.Fog('#102335',32,65);
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Renkli kart masası. Kartı ortaya sürükle, desteye dokun, boş alanda kamerayı döndür.');el.replaceChildren(renderer.domElement);
 const camera=new T.OrthographicCamera(-7,7,7,-7,.1,90);let yaw=0,elevation=1.12;
 const light=new T.DirectionalLight('#ffe4c0',2.1);light.position.set(-6,12,8);scene.add(light,new T.HemisphereLight('#f0f8ff','#294047',2.0));
 const table=new T.Group(),seats=new T.Group(),handGroup=new T.Group(),pileGroup=new T.Group(),tokens=new T.Group(),effects=new T.Group(),turnLayer=new T.Group();scene.add(table,seats,handGroup,pileGroup,tokens,effects,turnLayer);
 const geo=new Map(),mats=new Map(),textures=new Map();const portraitStretch=()=>Math.min(1.48,Math.max(1,el.clientHeight/Math.max(1,el.clientWidth)*.82));let stretch=portraitStretch();table.scale.z=stretch;let view=null,players=[],me=0,drag=null,selected=[],pendingWild=null,armed=false,fx=null,animation=0,disposed=false,gesture=null,pointerFrame=0,transients=[],lockUntil=0,graceUntil=0,previewFrame=0,turnFrame=0,turnTimer=0,turnKey='',wasReady=false;
 const getGeo=(k,fn)=>{if(!geo.has(k))geo.set(k,fn());return geo.get(k)};
 function mat(color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.67}));return mats.get(color)}
 function cylinder(r,h,color,x,y,z,parent=table){const m=new T.Mesh(getGeo('c'+r+','+h,()=>new T.CylinderGeometry(r,r,h,64)),mat(color));m.position.set(x,y,z);parent.add(m);return m}
 
 const wood=cylinder(5.87,.45,'#51382e',0,-.42,0),trim=cylinder(5.73,.15,'#caa879',0,-.12,0),felt=cylinder(5.57,.12,'#174e50',0,0,0);
 const feltTex=canvasTexture(256,256,(c,w,h)=>{c.fillStyle='#1c5556';c.fillRect(0,0,w,h);let n=137;for(let i=0;i<14000;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;const x=n%w;n=(Math.imul(n,1664525)+1013904223)>>>0;const y=n%h;c.fillStyle=i%2?'#b1e7d510':'#081d2720';c.fillRect(x,y,1+(i%3===0),1)}});
 feltTex.wrapS=feltTex.wrapT=T.RepeatWrapping;feltTex.repeat.set(3,3);textures.set('felt',feltTex);felt.material=new T.MeshStandardMaterial({map:feltTex,roughness:1});mats.set('felt',felt.material);
 const woodTex=canvasTexture(256,256,(c,w,h)=>{c.fillStyle='#664332';c.fillRect(0,0,w,h);for(let i=0;i<90;i++){c.strokeStyle=i%3?'#c3966740':'#2e1c1950';c.lineWidth=1+(i%4)*.35;c.beginPath();c.moveTo(0,i*3);c.bezierCurveTo(80,i*3+Math.sin(i)*5,180,i*3-5,w,i*3+2);c.stroke()}});
 textures.set('wood',woodTex);wood.material=new T.MeshStandardMaterial({map:woodTex,roughness:.68});mats.set('wood',wood.material);trim.material.roughness=.32;trim.material.metalness=.5;
 const auraLight=new T.PointLight('#6adad0',0,12,2);auraLight.position.set(0,3,0);scene.add(auraLight);
 const glowTex=canvasTexture(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'#ffffffb0');g.addColorStop(.45,'#ffffff4d');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h)});textures.set('glow',glowTex);
 const glowMat=new T.MeshBasicMaterial({map:glowTex,color:'#6adad0',transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending});mats.set('table-glow',glowMat);const tableGlow=new T.Mesh(getGeo('table-glow',()=>new T.PlaneGeometry(10.5,10.5)),glowMat);tableGlow.rotation.x=-Math.PI/2;tableGlow.position.y=.069;table.add(tableGlow);

 const rail=cylinder(5.77,.10,'#2c1d20',0,-.23,0);rail.material.roughness=.35;
 const outerTrim=new T.Mesh(getGeo('outer-trim',()=>new T.TorusGeometry(5.65,.065,10,96)),new T.MeshStandardMaterial({color:'#d7b77d',metalness:.55,roughness:.27}));outerTrim.rotation.x=-Math.PI/2;outerTrim.position.y=.02;table.add(outerTrim);mats.set('outer-trim',outerTrim.material);
 const innerTrim=new T.Mesh(getGeo('inner-trim',()=>new T.TorusGeometry(5.23,.018,6,96)),mat('#7bbaae'));innerTrim.rotation.x=-Math.PI/2;innerTrim.position.y=.077;table.add(innerTrim);
 const rim=new T.Mesh(getGeo('rim',()=>new T.TorusGeometry(5.36,.055,8,96)),mat('#b79b64'));rim.rotation.x=-Math.PI/2;rim.position.y=.08;table.add(rim);
 const center=new T.Mesh(getGeo('center',()=>new T.RingGeometry(1.68,1.72,64)),new T.MeshBasicMaterial({color:'#78d8ce',transparent:true,opacity:.4,side:T.DoubleSide}));center.rotation.x=-Math.PI/2;center.position.y=.075;table.add(center);
 for(const x of [-3.45,3.45])for(const z of [-3.45,3.45])cylinder(.26,.55,'#644638',x,-.61,z);
const floor=new T.Mesh(getGeo('floor',()=>new T.PlaneGeometry(200,200)),mat('#102638'));floor.rotation.x=-Math.PI/2;floor.position.y=-.76;scene.add(floor);
 const faceGeo=getGeo('face',()=>new T.PlaneGeometry(1.18,1.76)),bodyGeo=getGeo('body',()=>{
 const sh=new T.Shape(),x=.573,z=.863,r=.083;
 sh.moveTo(-x+r,-z);sh.lineTo(x-r,-z);sh.quadraticCurveTo(x,-z,x,-z+r);sh.lineTo(x,z-r);sh.quadraticCurveTo(x,z,x-r,z);sh.lineTo(-x+r,z);sh.quadraticCurveTo(-x,z,-x,z-r);sh.lineTo(-x,-z+r);sh.quadraticCurveTo(-x,-z,-x+r,-z);
 const g=new T.ExtrudeGeometry(sh,{depth:.027,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:5,steps:1});g.rotateX(-Math.PI/2);g.translate(0,-.0135,0);return g
 });
 const shadowTex=canvasTexture(128,128,(c)=>{const gr=c.createRadialGradient(64,64,8,64,64,64);gr.addColorStop(0,'#000000a0');gr.addColorStop(.6,'#00000060');gr.addColorStop(1,'#00000000');c.fillStyle=gr;c.fillRect(0,0,128,128)});textures.set('contact-shadow',shadowTex);
 const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:.65,depthWrite:false});mats.set('contact-shadow',shadowMat);
 const shadowGeo=getGeo('card-shadow',()=>new T.PlaneGeometry(1.55,2.16));
 const tempVec=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.34);
 function cardMesh(card,kind='back'){
  const key=card?card.color+':'+card.value:'back';
  if(!textures.has(key))textures.set(key,cardTexture(card));
  const g=new T.Group(),body=new T.Mesh(bodyGeo,mat('#f5e6c9'));g.add(body);if(kind==='hand'){const shadow=new T.Mesh(shadowGeo,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.set(.055,-.044,.055);shadow.raycast=()=>{};g.add(shadow)}
  if(!mats.has('face'+key))mats.set('face'+key,new T.MeshBasicMaterial({map:textures.get(key),transparent:true,side:T.FrontSide}));
  const face=new T.Mesh(faceGeo,mats.get('face'+key));face.rotation.x=-Math.PI/2;face.position.y=.03;g.add(face);g.userData={kind,id:card?.id,card};return g
 }
 function clear(g){g.clear()}
 function plaque(parent,title,subtitle,bg,x,z,width=2.5,action=null){
  const texture=textTexture(title,subtitle,bg),m=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),mesh=new T.Mesh(getGeo('label'+width,()=>new T.PlaneGeometry(width,width*.3125)),m);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.12,z);mesh.userData={kind:'token',action,ephemeral:true};parent.add(mesh);return mesh
 }
 function clearLabels(parent){for(const child of [...parent.children])if(child.userData.ephemeral){child.material.map?.dispose();child.material.dispose()}else if(child.userData.seatGlow)child.material.dispose();parent.clear()}
 function handPositions(n){const a=Math.min(1.12,9.5/Math.max(1,n-1));return Array.from({length:n},(_,i)=>new T.Vector3((i-(n-1)/2)*a,.23+i*.009,4.05*stretch+Math.min(.25,Math.abs(i-(n-1)/2)*.013)))}
 function seatAngle(i){const offset=(i-me+players.length)%players.length;return offset*Math.PI*2/players.length}
 function seatPosition(i,r=4.55){const a=seatAngle(i);return new T.Vector3(Math.sin(a)*r,.13,Math.cos(a)*r*stretch)}
 function rebuild(){
  if(!view)return;clearLabels(seats);clear(handGroup);clear(pileGroup);clearLabels(tokens);drag=null;selected=[];
  players.forEach((p,i)=>{const pos=seatPosition(i,i===me?5.48:4.65),rank=view.ranking.indexOf(i)+1,active=view.turn===i&&view.winner===null&&!rank,won=rank>0,subtitle=won?rank+'. SIRADA BİTİRDİ':(view.counts[i]+' KART'+(active?(i===me?' • SIRA SENDE':' • OYNUYOR'):'')+(view.counts[i]===1?' • UNO':''));
   const plate=plaque(seats,p.name+(i===me?' · Sen':p.bot?' · Bot':''),subtitle,active&&i===me?'#157b60':view.counts[i]===1?'#ba3c55':active||won?'#b17c25':'#254655',pos.x,pos.z,2.45);
   if(active||view.counts[i]===1){const halo=new T.Mesh(getGeo('seat-halo',()=>new T.PlaneGeometry(3.7,2.7)),new T.MeshBasicMaterial({map:glowTex,color:view.counts[i]===1?'#ff5e65':'#ffcf75',transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending}));halo.rotation.x=-Math.PI/2;halo.position.set(pos.x,.085,pos.z);halo.userData.seatGlow=true;seats.add(halo)}
   plate.rotation.z=0;plate.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),yaw).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2));
   if(i!==me&&!rank){const a=seatAngle(i),n=Math.min(view.counts[i],9),base=seatPosition(i,3.35);for(let j=0;j<n;j++){const back=cardMesh(null);back.scale.setScalar(.49);back.position.set(base.x+Math.cos(a)*(j-(n-1)/2)*.17,.14+j*.009,base.z-Math.sin(a)*(j-(n-1)/2)*.17);back.rotation.y=a;seats.add(back)}}
  });
  const positions=handPositions(view.hand.length);view.hand.forEach((c,i)=>{const mesh=cardMesh(c,'hand');mesh.scale.setScalar(1.28);mesh.position.copy(positions[i]);mesh.rotation.y=(i-(view.hand.length-1)/2)*-.021;mesh.userData.home=mesh.position.clone();mesh.userData.legal=view.legal.includes(c.id);
   if(mesh.userData.legal){const glow=new T.Mesh(getGeo('legal-card',()=>new T.BoxGeometry(1.24,.023,1.82)),mat('#a0efbd'));glow.position.y=-.036;glow.raycast=()=>{};mesh.add(glow);mesh.userData.legalGlow=glow;glow.visible=false}
   handGroup.add(mesh);
  });
  const depth=Math.min(6,Math.max(1,Math.ceil(view.deckCount/16)));for(let i=0;i<depth;i++){const c=cardMesh(null,'draw');c.position.set(-1.25,.13+i*.035,0);c.rotation.y=-.10;pileGroup.add(c)}
  const discard=cardMesh(view.top,'discard');discard.position.set(1.25,.20,0);discard.rotation.y=.12;pileGroup.add(discard);
  plaque(tokens,view.pending?'+'+view.pending+' ÇEK':'DESTE',view.deckCount+' kart',view.pending?'#a93a50':'#254655',-1.25,1.23,1.75,{type:'draw-card'});
  const colorName=COLOR_NAMES[view.color]||'Renk';
  plaque(tokens,(view.direction===1?'↻ ':'↺ ')+colorName,view.pending?'YIĞILAN +'+view.pending:view.combo>1?'KOMBO ×'+view.combo:'',PALETTE[view.color]||'#254655',0,-1.45,2.8);
  if(view.winner!==null){view.ranking.forEach((id,index)=>plaque(tokens,(index+1)+'. '+players[id].name,index===0?'ŞAMPİYON':'','#a87b29',0,-3.1+index*1.22,3.65))}else if(view.ranking.includes(me))plaque(tokens,view.ranking.indexOf(me)+1+'. OLDUN','Diğer oyuncular devam ediyor','#a87b29',0,3.5,3.4);
  else{
   if(view.unoPending===me&&view.unoRemaining>0)plaque(tokens,'UNO!','ŞİMDİ SÖYLE','#d33b50',-3.45,1.55,2.2,{type:'uno-token'});
   if(view.drawn!==null&&view.turn===me)plaque(tokens,'PAS','Çekilen kartı oynama','#3e5d71',4.0,1.7,1.55,{type:'pass-card'});
  }
  if(pendingWild!==null)colorTokens();
 }
 function colorTokens(){
  for(let i=0;i<4;i++){const x=(i-1.5)*1.48;plaque(tokens,COLOR_NAMES[COLORS[i]],'',PALETTE[COLORS[i]],x,2.16,1.35,{type:'choose-color',color:COLORS[i]})}plaque(tokens,'İPTAL','','#405468',4.1,2.16,1.25,{type:'cancel-color'});
 }
 function draw(){if(!disposed)renderer.render(scene,camera)}
 function clearTurn(){cancelAnimationFrame(turnFrame);turnFrame=0;clearLabels(turnLayer);turnKey=''}
 function updateTurn(animate=true){
  clearTimeout(turnTimer);turnTimer=0;if(disposed||!view)return;
  const mine=view.winner===null&&!view.ranking.includes(me)&&view.turn===me;
  const state=cardTurnState(view,me,busy()),ready=state==='ready';
  const oldReady=wasReady;wasReady=ready;el.dataset.turn=state;
  const hint=document.getElementById('hint');if(hint){hint.dataset.turn=state;if(ready){const base=hint.textContent.replace(/^SIRA SENDE! • /,'');const msg=base.startsWith('Sıra sana geçiyor')?(view.pending?'+'+view.pending+' çek veya kombo yap':view.legal.length?'Işıklı kartlarını oyna • Aynı değerleri birlikte atabilirsin':'Desteye dokunarak kart çek'):base;const label='SIRA SENDE! • '+msg;if(hint.textContent!==label)hint.textContent=label}else if(state==='incoming')hint.textContent='Sıra sana geçiyor • Animasyon bitiyor';}
  for(const c of handGroup.children){if(c.userData.legalGlow)c.userData.legalGlow.visible=ready}
  const key=state+':'+view.turn+':'+view.pending+':'+view.legal.length+':'+(pendingWild!==null);
  if(key!==turnKey){
   clearTurn();turnKey=key;
   if((ready||state==='waiting'||state==='incoming')&&pendingWild===null){
    const title=ready?'SIRA SENDE!':state==='incoming'?'SIRA SANA GEÇİYOR':players[view.turn]?.name+' OYNUYOR';
    const subtitle=ready?(view.pending?'+'+view.pending+' çek veya kombo yap':view.legal.length?'Işıklı kartlarını oyna':'Desteden kart çek'):state==='incoming'?'Hamle animasyonu bitiyor':'';
    const tag=plaque(turnLayer,title,subtitle,ready?'#126b50':state==='incoming'?'#615232':'#304b5b',0,2.0,ready?3.9:3.4);tag.position.y=.31;tag.renderOrder=5;
    tag.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),yaw).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2));tag.raycast=()=>{};
    if(ready){const halo=new T.Mesh(getGeo('hand-ready-halo',()=>new T.PlaneGeometry(10.4,3.2)),new T.MeshBasicMaterial({map:glowTex,color:'#5cffb8',transparent:true,opacity:.46,depthWrite:false,blending:T.AdditiveBlending}));halo.rotation.x=-Math.PI/2;halo.position.set(0,.09,4.05*stretch);halo.userData.seatGlow=true;turnLayer.add(halo);halo.raycast=()=>{};
     if(animate&&!oldReady&&!reduced()){const start=performance.now();function pulse(now){if(disposed||!wasReady)return;const t=clamp((now-start)/1250,0,1),p=Math.sin(t*Math.PI);tag.scale.setScalar(1+p*.13);halo.material.opacity=.46+p*.27;draw();if(t<1)turnFrame=requestAnimationFrame(pulse);else turnFrame=0}turnFrame=requestAnimationFrame(pulse)}
    }
   }
  }
  if(ready&&!oldReady&&animate){turnChime();try{navigator.vibrate?.(35)}catch{}}
  if(mine&&!ready&&view.unoPending===null&&busy())turnTimer=setTimeout(()=>updateTurn(),Math.max(35,Math.max(lockUntil,graceUntil)-performance.now()+20));
  draw()
 }
 function fit(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const newStretch=portraitStretch();if(Math.abs(newStretch-stretch)>.02){stretch=newStretch;table.scale.z=stretch;if(view&&!busy()){rebuild();turnKey='';updateTurn(false)}}renderer.setSize(w,h,false);const aspect=w/h;const half=5.85,vert=5.85*stretch;camera.left=-Math.max(half,vert*aspect);camera.right=-camera.left;camera.top=Math.max(vert,half/aspect);camera.bottom=-camera.top;camera.updateProjectionMatrix();orient();draw()}
 function orient(){const r=25;camera.position.set(r*Math.cos(elevation)*Math.sin(yaw),r*Math.sin(elevation),r*Math.cos(elevation)*Math.cos(yaw));camera.lookAt(0,0,0);for(const child of [...seats.children,...turnLayer.children])if(child.userData.ephemeral)child.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),yaw).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2))}
 function clearFx(){auraLight.intensity=0;glowMat.opacity=.24;cancelAnimationFrame(animation);animation=0;for(const child of effects.children){if(child.userData.ephemeral){child.material.map?.dispose();child.material.dispose()}if(child.userData.fxMaterial)child.material.dispose()}effects.clear();transients=[];fx=null;lockUntil=0}
 function launchFx(event,previous){
  clearFx();const card=event.card,combo=event.combo||1,multi=Math.min(5,combo),spec=card&&EFX[card.value],num=card&&!spec?Number(card.value):0;
  let duration=cardEffectDuration(event);
  if(reduced())duration=180;
  const start=performance.now();lockUntil=start+duration;fx={event,start,duration};
  if(event.type==='deal'){for(const c of handGroup.children)c.visible=false;fx.deal=true}
  if(event.type==='play'&&card){
   const played=event.cards||[card];played.forEach((c,i)=>{const fly=cardMesh(c);const from=event.actor===me?new T.Vector3((i-(played.length-1)/2)*.36,.45,4.05*stretch):seatPosition(event.actor,3.3);fly.position.copy(from);effects.add(fly);transients.push({mesh:fly,from,to:new T.Vector3(1.25,.29+i*.018,0),start:i*.035,end:.37+i*.035,kind:'fly'})});
   const top=pileGroup.children.at(-1);if(top)top.visible=false;fx.top=top;
   const palette=event.color||card.color,base=PALETTE[palette]||'#f4d778',count=reduced()?0:Math.min(120,spec?24+multi*16:12+num*4);
   fx.color=base;fx.strength=multi;glowMat.color.set(base);auraLight.color.set(base);
   if(!reduced()){for(let i=0;i<Math.min(5,multi+(spec?1:0));i++){const mesh=new T.Mesh(getGeo('impact-wave',()=>new T.TorusGeometry(1,.042,6,64)),new T.MeshBasicMaterial({color:i%2?'#fff0bd':base,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));mesh.userData.fxMaterial=true;mesh.rotation.x=-Math.PI/2;mesh.position.set(1.25,.1,0);effects.add(mesh);transients.push({mesh,kind:'impact',index:i,strength:multi})}}
   const shape=spec?.shape||(num%3===0?'ring':num%3===1?'spark':'burst');
   const colors=shape==='rainbow'?COLORS.map(c=>PALETTE[c]):[base,'#fff5c3'];
   for(let i=0;i<count;i++){const a=i/count*Math.PI*2+(i%7)*.11,dist=(.7+(i%11)*.19)*(1+multi*.12);const type=shape==='shield'||shape==='ring'?'ring':shape==='vortex'?'shard':num%2?'star':'spark';
    const geom=getGeo('fx'+type,()=>type==='ring'?new T.TorusGeometry(.08,.023,5,9):type==='shard'?new T.ConeGeometry(.07,.28,4):type==='star'?new T.OctahedronGeometry(.12):new T.SphereGeometry(.065,6,5));
    const mesh=new T.Mesh(geom,mat(colors[i%colors.length]));mesh.position.set(1.25,.3,0);effects.add(mesh);transients.push({mesh,a,dist,phase:i*.27,kind:shape,scale:.7+multi*.15})
   }
   
   if(!reduced()){
    // Action-card signatures are actual 3D objects, not merely text changes.
    if(spec?.shape==='shield'){
     const pos=seatPosition((event.actor+view.direction+players.length)%players.length,2.85);
     const barrier=new T.Mesh(getGeo('shield',()=>new T.CylinderGeometry(.93,.93,.08,32)),new T.MeshStandardMaterial({color:base,emissive:base,emissiveIntensity:.7,transparent:true,opacity:.88}));barrier.userData.fxMaterial=true;barrier.rotation.x=Math.PI/2;barrier.position.copy(pos);barrier.position.y=.95;effects.add(barrier);transients.push({mesh:barrier,kind:'barrier',pos:barrier.position.clone(),strength:multi});
     const cross=plaque(effects,'⊘','', '#822e41',pos.x,pos.z,1.45);cross.position.y=.35;transients.push({mesh:cross,kind:'banner'});
    }else if(spec?.shape==='vortex'){
     for(let i=0;i<Math.min(4,multi+1);i++){const m=new T.Mesh(getGeo('reverse-ring',()=>new T.TorusGeometry(1,.075,8,64)),new T.MeshBasicMaterial({color:i%2?base:'#ffe6a3',transparent:true,opacity:.8}));m.userData.fxMaterial=true;m.rotation.x=-Math.PI/2;m.position.y=.3+i*.08;effects.add(m);transients.push({mesh:m,kind:'wave',index:i,strength:multi})}
     for(let i=0;i<2;i++){const arrow=new T.Mesh(getGeo('arrow',()=>new T.ConeGeometry(.18,.52,4)),mat(base));effects.add(arrow);transients.push({mesh:arrow,kind:'arrow',index:i,strength:multi})}
    }else if(spec?.shape==='rainbow'||card.value==='draw4'){
     for(let k=0;k<4;k++){const m=new T.Mesh(getGeo('color-beam',()=>new T.CylinderGeometry(.11,.24,2,8)),new T.MeshBasicMaterial({color:PALETTE[COLORS[k]],transparent:true,opacity:.72}));m.userData.fxMaterial=true;effects.add(m);transients.push({mesh:m,kind:'beam',index:k,strength:multi})}
    }
    if(spec?.shape==='stack'){const copies=Math.min(16,event.pending||event.drawn||(card.value==='draw4'?4:2));for(let i=0;i<copies;i++){const copy=cardMesh(null);copy.scale.setScalar(.55);copy.position.set(1.25,.5,0);effects.add(copy);const to=event.pending?new T.Vector3(2.8,.38+i*.045,-.12):seatPosition(event.drawTarget??view.turn,3);transients.push({mesh:copy,from:new T.Vector3(1.25,.5+i*.05,0),to,start:.22+i*.018,end:.78,kind:'stack-fly',hold:!!event.pending})}}
    if(!spec){
     for(let i=0;i<Math.max(1,num);i++){const a=i/Math.max(1,num)*Math.PI*2;const ring=new T.Mesh(getGeo('number-mark',()=>new T.TorusGeometry(.18,.033,6,18)),mat(base));ring.rotation.x=-Math.PI/2;effects.add(ring);transients.push({mesh:ring,kind:'number',a,index:i,strength:multi})}
    }
    if(event.rank||event.winner!==null&&event.winner!==undefined){for(let i=0;i<64;i++){const mesh=new T.Mesh(getGeo('confetti',()=>new T.BoxGeometry(.09,.025,.18)),mat(PALETTE[COLORS[i%4]]));effects.add(mesh);transients.push({mesh,kind:'confetti',a:i*.618*Math.PI*2,dist:1+(i%17)*.21,phase:i*.19,scale:1})}}
   }

   const label=event.rank?event.rank+'. SIRA!':event.winner!==null&&event.winner!==undefined?'ZAFER!':spec?(event.pending?'+'+event.pending+' KART':spec.name):String(card.value)+' • '+COLOR_NAMES[palette];
   const subtitle=event.rank?event.rank+'. SIRADA BİTİRDİ':combo>1?(combo>=5?'EFSANE ZİNCİR':combo>=3?'SÜPER KOMBO':'KOMBO')+' ×'+combo:view.counts[event.actor]===1?'TEK KART!':'';
   const banner=plaque(effects,label,subtitle,base,0,-2.5,3.8);banner.position.y=.40;transients.push({mesh:banner,kind:'banner'});
   sound(card,combo);
  }else if(event.type==='draw'||event.type==='deal'){
   const count=event.type==='deal'?Math.min(28,players.length*7):Math.min(16,event.count||0);
   for(let i=0;i<count;i++){const actor=event.type==='deal'?(i%players.length):event.actor,mesh=cardMesh(null);mesh.scale.setScalar(.68);effects.add(mesh);const dest=actor===me?new T.Vector3((i%7-3)*.42,.35,3.75):seatPosition(actor,3.4);transients.push({mesh,from:new T.Vector3(-1.25,.3,0),to:dest,start:event.type==='deal'?i*.019:i*.025,end:Math.min(1,.45+i*.025),kind:'fly'})}
   sound(null,1)
  }else if(event.type==='uno'||event.type==='uno-penalty'){
   const penalty=event.type==='uno-penalty',base=penalty?'#ef634a':'#e8ba51',pos=seatPosition(event.actor,3.3);fx.color=base;fx.strength=2;glowMat.color.set(base);auraLight.color.set(base);
   const banner=plaque(effects,penalty?'UNO KAÇTI!':'UNO!',penalty?'+'+event.count+' kart':players[event.actor].name+' • Tek kart kaldı',penalty?'#a62c43':'#9f6929',0,-2.5,3.6);banner.position.y=.4;transients.push({mesh:banner,kind:'banner'});
   if(!reduced()){for(let i=0;i<28;i++){const mesh=new T.Mesh(getGeo('uno-spark',()=>new T.OctahedronGeometry(.11)),mat(i%2?base:'#fff1a8'));effects.add(mesh);transients.push({mesh,kind:'confetti',a:i*.618*6.283,dist:1+(i%9)*.33,phase:i*.19,scale:1})}
   if(penalty)for(let i=0;i<event.count;i++){const mesh=cardMesh(null);effects.add(mesh);transients.push({mesh,from:new T.Vector3(-1.25,.3,0),to:pos,start:.12+i*.1,end:.8,kind:'fly'})}}
   sound({color:penalty?'red':'wild',value:penalty?'skip':'wild'},2);
  }
  function tick(now){
   if(disposed)return;const t=clamp((now-start)/duration,0,1);if(fx?.color&&!reduced()){const pulse=Math.sin(Math.PI*clamp((t-.2)/.8,0,1));auraLight.intensity=pulse*(8+fx.strength*4);glowMat.opacity=.24+pulse*.32}
   for(const q of transients){const m=q.mesh;if(q.kind==='fly'){const p=clamp((t-q.start)/Math.max(.01,q.end-q.start),0,1);m.visible=t>=q.start&&p<1;m.position.lerpVectors(q.from,q.to,p);m.position.y+=Math.sin(p*Math.PI)*(.8+multi*.1);m.rotation.y=Math.sin(p*Math.PI)*.9}
    
    else if(q.kind==='impact'){const p=clamp((t-.34-q.index*.055)/.58,0,1);m.visible=p>0&&p<1;m.scale.setScalar(.25+p*(2.6+q.strength*.42));m.material.opacity=(1-p)*.78}
    else if(q.kind==='stack-fly'){const p=clamp((t-q.start)/Math.max(.01,q.end-q.start),0,1);m.visible=t>=q.start&&(p<1||q.hold);m.position.lerpVectors(q.from,q.to,p);m.position.y+=Math.sin(p*Math.PI)*.85;m.rotation.y=Math.sin(p*Math.PI)*1.3}
    else if(q.kind==='barrier'){const p=clamp((t-.2)/.8,0,1),v=Math.sin(p*Math.PI);m.visible=t>.2;m.scale.setScalar(Math.max(.01,v)*(1+q.strength*.1));m.material.opacity=v*.9}
    else if(q.kind==='wave'){const p=clamp((t-.18-q.index*.07)/.72,0,1);m.visible=p>0&&p<1;m.scale.setScalar(.6+p*(3.4+q.strength*.25));m.material.opacity=(1-p)*.8}
    else if(q.kind==='arrow'){const p=clamp((t-.18)/.82,0,1),a=q.index*Math.PI+p*6.283*view.direction;m.visible=p>0&&p<1;m.position.set(Math.cos(a)*3.3,.35,Math.sin(a)*3.3);m.rotation.set(0,-a,Math.PI/2);m.scale.setScalar(Math.max(.01,Math.sin(p*Math.PI))*(1+q.strength*.2))}
    else if(q.kind==='beam'){const p=clamp((t-.18)/.82,0,1),a=q.index*Math.PI/2+p*1.6,r=1+p*2.6;m.visible=p>0&&p<1;m.position.set(Math.cos(a)*r,.8,Math.sin(a)*r);m.scale.set(1+q.strength*.13,Math.max(.01,Math.sin(p*Math.PI))*(1+q.strength*.28),1+q.strength*.13);m.material.opacity=Math.sin(p*Math.PI)*.8}
    else if(q.kind==='number'){const p=clamp((t-.15-q.index*.025)/.7,0,1),r=.65+1.6*p;m.visible=p>0&&p<1;m.position.set(1.25+Math.cos(q.a)*r,.23+Math.sin(p*Math.PI)*.8,Math.sin(q.a)*r);m.scale.setScalar(Math.max(.01,Math.sin(p*Math.PI))*1.4)}
    else if(q.kind==='confetti'){const p=clamp((t-.15)/.85,0,1);m.visible=p>0&&p<1;m.position.set(Math.cos(q.a)*q.dist*p,.2+Math.sin(p*Math.PI)*(2.3+Math.sin(q.phase)),Math.sin(q.a)*q.dist*p);m.rotation.set(p*9+q.phase,p*7,p*4);m.scale.setScalar(Math.max(.1,1-p*.65))}
    else if(q.kind==='banner'){m.scale.setScalar(Math.max(.001,Math.min(1,t*7,(1-t)*6)));m.visible=t>.21}
    else{const p=clamp((t-.24)/.76,0,1),a=q.a+(q.kind==='vortex'?p*7:0),r=q.dist*Math.sin(p*Math.PI*.8);m.visible=t>.24&&t<.98;m.position.set(1.25+Math.cos(a)*r,.25+Math.sin(Math.PI*p)*(.45+q.scale*.8)+Math.abs(Math.sin(q.phase))*p,Math.sin(a)*r);m.rotation.set(p*7,q.phase+p*3,p*4);m.scale.setScalar(Math.max(.01,Math.sin(Math.PI*p))*q.scale)}
   }
   if(fx?.top&&t>.37){fx.top.visible=true;const p=clamp((t-.37)/.15,0,1);fx.top.scale.setScalar(1+Math.sin(p*Math.PI)*.12);}if(fx?.deal){for(const [i,c] of handGroup.children.entries())c.visible=t>=.40+i*.07}
   draw();if(t<1)animation=requestAnimationFrame(tick);else{if(fx?.top){fx.top.visible=true;fx.top.scale.setScalar(1)}for(const c of handGroup.children)c.visible=true;clearFx();updateTurn()}
  }animation=requestAnimationFrame(tick)
 }
 function setView(g,p,index){cancelAnimationFrame(previewFrame);previewFrame=0;graceUntil=performance.now()+(g.unoRemaining||0);const previous=view,changed=!previous||g.seq!==previous.seq||g.top.id!==previous.top.id;view=g;players=p;me=index;if(changed){if(previous&&g.event.actor===me&&g.event.type==='play')armed=false;pendingWild=null;selected=[]}
  if(g.hand.length!==2)armed=false;if(changed){rebuild();launchFx(g.event,previous);updateTurn()}else updateTurn();
 }
 function busy(){return performance.now()<Math.max(lockUntil,graceUntil)}
 function send(m){if(busy()&&m.type!=='uno')return;if(view.winner!==null||view.ranking.includes(me))return;dispatch(m)}

 function eligible(id){if(view.legal.includes(id))return true;if(!view.stack||view.drawn!==null||!selected.length)return false;const first=view.hand.find(c=>c.id===selected[0]),card=view.hand.find(c=>c.id===id);return !!first&&!!card&&first.value===card.value}
 function syncSelection(){
  for(const c of handGroup.children){c.position.copy(c.userData.home);const picked=selected.includes(c.userData.id);c.scale.setScalar(picked?1.40:1.28);if(picked)c.position.y+=.48;
   if(!c.userData.selectionGlow){const ring=new T.Mesh(getGeo('selection-glow',()=>new T.BoxGeometry(1.29,.026,1.87)),mat('#ffb83d'));ring.position.y=-.055;ring.visible=false;c.add(ring);c.userData.selectionGlow=ring;ring.raycast=()=>{}}
   c.userData.selectionGlow.visible=picked;
  }
  draw();
 }
 function select(id){
  if(selected.includes(id)){selected=selected.filter(x=>x!==id);if(selected.length&&!view.legal.includes(selected[0]))selected=[]}
  else if(eligible(id)){const first=view.hand.find(c=>c.id===selected[0]),card=view.hand.find(c=>c.id===id);selected=view.stack&&view.drawn===null&&first&&first.value===card.value?[...selected,id]:[id]}
  syncSelection();if(selected.length>1)document.getElementById('hint').textContent='SIRA SENDE! • '+selected.length+' kart seçildi • Birini ortaya sürükle veya atılan desteye dokun';
 }
 function play(id,color){
  const ids=Array.isArray(id)?id:[id];
  if(!ids.length||!view.legal.includes(ids[0]))return;
  const card=view.hand.find(c=>c.id===ids.at(-1));if(!card)return;
  if(card.color==='wild'&&!color){pendingWild=ids.slice();rebuild();updateTurn(false);return}
  pendingWild=null;send(ids.length===1?{type:'play-card',id:ids[0],color}:{type:'play-cards',ids,color});selected=[];
 }
 function token(m){if(!m)return;if(m.type==='cancel-color'){pendingWild=null;selected=[];rebuild();updateTurn(false);return}if(m.type==='choose-color'){if(pendingWild!==null)play(pendingWild,m.color);return}if(m.type==='uno-token'){if(view.unoPending===me&&performance.now()<graceUntil)send({type:'uno'});return}if(view.turn!==me)return;send(m)}
 function rayAt(e){const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);return ray}
 function hitAt(e){const hits=rayAt(e).intersectObjects([handGroup,pileGroup,tokens],true);for(const hit of hits){let o=hit.object;while(o&&!o.userData.kind)o=o.parent;if(o?.userData.kind)return o}return null}
 const canvas=renderer.domElement;
 canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||!view)return;unlockCardsAudio();const hit=hitAt(e);gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,hit,moved:false};if(!busy()&&pendingWild===null&&hit?.userData.kind==='hand'&&eligible(hit.userData.id)){drag=hit;drag.position.y=.65;drag.scale.setScalar(1.45);draw()}try{canvas.setPointerCapture(e.pointerId)}catch{}});
 canvas.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.lx,dy=e.clientY-gesture.ly;gesture.lx=e.clientX;gesture.ly=e.clientY;if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7)gesture.moved=true;
  if(drag&&gesture.moved){if(rayAt(e).ray.intersectPlane(plane,tempVec)){drag.position.set(clamp(tempVec.x,-5,5),.55,clamp(tempVec.z,-4.5,4.6));draw()}}
  else if(gesture.moved&&!gesture.hit){yaw=clamp(yaw-dx*.006,-.52,.52);elevation=clamp(elevation+dy*.005,.91,1.42);orient();draw()}
 });
 function cancel(){if(drag){drag.position.copy(drag.userData.home);drag.scale.setScalar(1.28);drag=null;syncSelection()}gesture=null}
 canvas.addEventListener('pointercancel',cancel);

 canvas.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const g=gesture,hit=g.hit,moved=g.moved;gesture=null;
  if(drag){const card=drag,id=card.userData.id,validDrop=Math.abs(card.position.x-1.25)<2.45&&Math.abs(card.position.z)<1.95;drag=null;card.position.copy(card.userData.home);card.scale.setScalar(1.28);
   if(moved&&validDrop&&!busy()){const first=view.hand.find(c=>c.id===selected[0]),same=first&&first.value===card.userData.card.value;const ids=same&&view.stack&&view.drawn===null?(selected.includes(id)?selected:[...selected,id]):[id];play(ids);return}
   if(!moved){select(id);return}syncSelection();return;
  }
  if(moved||!hit)return;if(hit.userData.action?.type==='uno-token'){token(hit.userData.action);return}if(busy())return;
  const kind=hit.userData.kind;if(kind==='token'){token(hit.userData.action);return}if(view.turn!==me)return;
  if(kind==='discard'&&selected.length){play(selected);return}if(kind==='draw')send({type:'draw-card'});
 });
 canvas.addEventListener('keydown',e=>{if(e.key==='Escape'){pendingWild=null;armed=false;rebuild();updateTurn(false)}else if(e.key.toLowerCase()==='u'&&view?.unoPending===me){e.preventDefault();unlockCardsAudio();send({type:'uno'})}else if(e.key===' '&&view?.turn===me){e.preventDefault();unlockCardsAudio();send({type:'draw-card'})}});
 const observer=new ResizeObserver(fit);observer.observe(el);fit();
 return {setView,busy,previewBot(actor,action){if(reduced()||!['play-card','play-cards'].includes(action.type))return;cancelAnimationFrame(previewFrame);const pos=seatPosition(actor,3.35);const cards=seats.children.filter(c=>c.userData.kind==='back');const mesh=cards.sort((a,b)=>a.position.distanceToSquared(pos)-b.position.distanceToSquared(pos))[0];if(!mesh)return;const start=performance.now(),from=mesh.position.clone();function step(now){const p=clamp((now-start)/430,0,1);mesh.position.y=from.y+Math.sin(p*Math.PI/2)*.48;mesh.rotation.z=Math.sin(p*Math.PI/2)*.17;draw();if(p<1)previewFrame=requestAnimationFrame(step)}previewFrame=requestAnimationFrame(step)},action(m){unlockCardsAudio();if(m.type==='play-card')play(m.id,m.color);else if(m.type==='uno-token')token(m);else send(m)},dispose(){disposed=true;clearTimeout(turnTimer);clearTurn();delete el.dataset.turn;const hint=document.getElementById('hint');if(hint)delete hint.dataset.turn;cancelAnimationFrame(previewFrame);clearFx();clearLabels(seats);clearLabels(tokens);observer.disconnect();geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());center.material.dispose();renderer.dispose();canvas.remove()}}
}
