
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRoom} from '../shared/phone-room.js';
const rng=(a,b)=>b-1;
test('phone Ludo host permissions, dice and disconnect',()=>{const r=makeRoom('123456','ludo','a','A',rng);r.add('b','B');r.act('a',{type:'ready'});r.act('b',{type:'ready'});assert.throws(()=>r.act('b',{type:'start'}));r.act('a',{type:'start'});r.act('a',{type:'roll'});assert.equal(r.view('b').room.game.dice,6);r.act('a',{type:'move',index:0});assert.equal(r.view('b').room.game.pawns[0][0],0);r.remove('b');assert.equal(r.view('a').room.game,null)});
test('phone Vampire keeps secret state out of guest snapshots',()=>{const r=makeRoom('123456','vampire','a','A',rng);for(const id of ['b','c','d','e'])r.add(id,id);for(const id of r.ids())r.act(id,{type:'ready'});r.act('a',{type:'start'});const g=r.view('d').room.game;assert.equal(g.role,'villager');assert.ok(!('roles' in g));assert.ok(!('night' in g));for(const id of r.ids())r.act(id,{type:'confirm-role'});assert.equal(r.view('d').room.game.phase,'night');assert.deepEqual(r.view('d').room.game.targets,[])});

test('card rooms keep opponent hands private and respect the room mode',()=>{const r=makeRoom('123456','cards','a','A',rng,{stack:false});r.add('b','B');r.act('a',{type:'ready'});r.act('b',{type:'ready'});r.act('a',{type:'start'});const a=r.view('a').room.game,b=r.view('b').room.game;assert.equal(a.stack,false);assert.equal(a.hand.length,7);assert.equal(b.hand.length,7);assert.equal(b.legal.length,0);assert.ok(!('hands' in a)&&!('deck' in a));assert.ok(a.hand.every(c=>!b.hand.some(d=>d.id===c.id)));assert.throws(()=>r.act('b',{type:'play-card',id:a.hand[0].id}));});
