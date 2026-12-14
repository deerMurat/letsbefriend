
import {mkdir,copyFile,readFile,writeFile,rm,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
await rm('dist',{recursive:true,force:true});await mkdir('dist/shared',{recursive:true});
for(const name of ['app.js','village.js','phone-host.js','cards-table.js','okey101-table.js']){
 let src=await readFile('public/'+name,'utf8');
 src=src.replace(/(from |import\()'\//g,"$1'./").replace("register('/sw.js')","register('./sw.js')").replace("$('addresses').textContent=location.origin","$('addresses').textContent=new URL('./',location.href).href");
 await writeFile('dist/'+name,src);
}
for(const name of ['style.css','icon.svg'])await copyFile('public/'+name,'dist/'+name);
for(const name of ['ludo.js','vampire.js','phone-room.js','cards.js','okey101.js'])await copyFile('shared/'+name,'dist/shared/'+name);
await copyFile('node_modules/three/build/three.module.js','dist/three.js');
try{await copyFile('node_modules/three/build/three.core.js','dist/three.core.js')}catch(e){if(e.code!=='ENOENT')throw e;await writeFile('dist/three.core.js','// Three build has no separate core.')}
await copyFile('node_modules/peerjs/dist/peerjs.min.js','dist/peerjs.min.js');
const manifest=JSON.parse(await readFile('public/manifest.webmanifest','utf8'));manifest.start_url='./';manifest.scope='./';for(const icon of manifest.icons)icon.src='./'+icon.src.replace(/^\//,'');await writeFile('dist/manifest.webmanifest',JSON.stringify(manifest));
const html=(await readFile('public/index.html','utf8')).replace('<html lang="tr">','<html lang="tr" data-transport="p2p">').replace('</head>','<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#245e45"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="apple-touch-icon" href="/icon.svg"></head>').replace('<script type="module" src="/app.js">','<script src="/peerjs.min.js"></script><script type="module" src="/app.js">').replace(/(href|src)="\//g,'$1="./');
await writeFile('dist/index.html',html);await writeFile('dist/.nojekyll','');
const sw=`
const ROOT=new URL(self.registration.scope);
const PREFIX='letsbefriend:'+ROOT.pathname+':';
const CACHE=PREFIX+'__BUILD_HASH__';
const ASSETS=['./','app.js','style.css','village.js','phone-host.js','cards-table.js','okey101-table.js','shared/okey101.js','shared/cards.js','shared/ludo.js','shared/vampire.js','shared/phone-room.js','three.js','three.core.js','peerjs.min.js','manifest.webmanifest','icon.svg'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.open(CACHE).then(c=>c.match(ROOT.href)).then(r=>r||Response.error())));return;}
 if(ASSETS.includes(url.href))e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||Response.error())));
});`;
const hash=createHash('sha256').update(sw);
async function digest(dir){for(const e of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const p=dir+'/'+e.name;if(e.isDirectory())await digest(p);else hash.update(p).update(await readFile(p));}}
await digest('dist');await writeFile('dist/sw.js',sw.replace('__BUILD_HASH__',hash.digest('hex').slice(0,16)));
