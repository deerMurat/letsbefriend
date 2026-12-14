
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRoom} from '../shared/phone-room.js';
const rng=(a,b)=>b-1;
test('phone Ludo host permissions, dice and disconnect',()=>{const r=makeRoom('123456','ludo','a','A',rng);r.add('b','B');r.act('a',{type:'ready'});r.act('b',{type:'ready'});assert.throws(()=>r.act('b',{type:'start'}));r.act('a',{type:'start'});r.act('a',{type:'roll'});assert.equal(r.view('b').room.game.dice,6);r.act('a',{type:'move',index:0});assert.equal(r.view('b').room.game.pawns[0][0],0);r.remove('b');assert.equal(r.view('a').room.game,null)});
test('phone Vampire keeps secret state out of guest snapshots',()=>{const r=makeRoom('123456','vampire','a','A',rng);for(const id of ['b','c','d','e'])r.add(id,id);for(const id of r.ids())r.act(id,{type:'ready'});r.act('a',{type:'start'});const g=r.view('d').room.game;assert.equal(g.role,'villager');assert.ok(!('roles' in g));assert.ok(!('night' in g));for(const id of r.ids())r.act(id,{type:'confirm-role'});assert.equal(r.view('d').room.game.phase,'night');assert.deepEqual(r.view('d').room.game.targets,[])});
