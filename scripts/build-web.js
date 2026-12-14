
import {mkdir,copyFile,readFile,writeFile,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist/shared',{recursive:true});
for(const name of ['app.js','style.css','village.js','phone-host.js','manifest.webmanifest','icon.svg','sw.js'])await copyFile('public/'+name,'dist/'+name);
for(const name of ['ludo.js','vampire.js','phone-room.js'])await copyFile('shared/'+name,'dist/shared/'+name);
await copyFile('node_modules/three/build/three.module.js','dist/three.js');
try{await copyFile('node_modules/three/build/three.core.js','dist/three.core.js')}catch(e){if(e.code!=='ENOENT')throw e;await writeFile('dist/three.core.js','// Three build has no separate core.')}
await copyFile('node_modules/peerjs/dist/peerjs.min.js','dist/peerjs.min.js');
const html=(await readFile('public/index.html','utf8')).replace('<html lang="tr">','<html lang="tr" data-transport="p2p">').replace('</head>','<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#245e45"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="apple-touch-icon" href="/icon.svg"></head>').replace('<script type="module" src="/app.js">','<script src="/peerjs.min.js"></script><script type="module" src="/app.js">');
await writeFile('dist/index.html',html);
