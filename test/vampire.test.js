
import test from 'node:test';
import assert from 'node:assert/strict';
import {newVampire,vampireAct,vampireView} from '../shared/vampire.js';
const g5=()=>newVampire(5,(a,b)=>b-1);
function reveal(g){g.roles.forEach((_,i)=>vampireAct(g,i,{type:'confirm-role'}))}
function night(g,v=3,d=4,s=0){vampireAct(g,0,{type:'night-action',target:v});vampireAct(g,1,{type:'night-action',target:d});vampireAct(g,2,{type:'night-action',target:s})}
test('role distributions and bounds',()=>{for(let n=5;n<=12;n++){const g=newVampire(n,(a,b)=>b-1);assert.equal(g.roles.length,n);assert.equal(g.roles.filter(x=>x==='vampire').length,n<8?1:n<11?2:3);assert.equal(g.roles.filter(x=>x==='doctor').length,1)}assert.throws(()=>newVampire(4,()=>0))});
test('private views never expose raw role arrays, night votes or other insights',()=>{const g=g5();reveal(g);vampireAct(g,0,{type:'night-action',target:3});const v=vampireView(g,3);assert.equal(v.role,'villager');for(const k of ['roles','night','votes'])assert.ok(!Object.hasOwn(v,k));assert.deepEqual(v.insights,[]);assert.deepEqual(v.targets,[]);assert.equal(v.submitted,false)});
test('doctor prevents elimination and seer alone sees result',()=>{const g=g5();reveal(g);night(g,3,3,0);assert.equal(g.phase,'discussion');assert.equal(g.history[0].eliminated,null);assert.equal(vampireView(g,2).insights[0].isVampire,true);assert.deepEqual(vampireView(g,1).insights,[])});
test('night rejects villagers, invalid targets and duplicate submissions',()=>{const g=g5();reveal(g);assert.throws(()=>vampireAct(g,3,{type:'night-action',target:0}));assert.throws(()=>vampireAct(g,0,{type:'night-action',target:0}));vampireAct(g,0,{type:'night-action',target:3});assert.throws(()=>vampireAct(g,0,{type:'night-action',target:4}))});
test('host opens vote, eliminated player cannot vote, villagers win',()=>{const g=g5();reveal(g);night(g);assert.equal(g.alive[3],false);assert.throws(()=>vampireAct(g,1,{type:'open-vote'}));vampireAct(g,3,{type:'open-vote'},true);assert.throws(()=>vampireAct(g,3,{type:'vote',target:0}));for(const [i,t] of [[0,1],[1,0],[2,0],[4,0]])vampireAct(g,i,{type:'vote',target:t});assert.equal(g.winner,'villagers');assert.deepEqual(vampireView(g,4).roles,g.roles)});
test('tie causes no elimination and advances round',()=>{const g=g5();reveal(g);night(g);vampireAct(g,0,{type:'open-vote'},true);for(const [i,t] of [[0,1],[1,0],[2,1],[4,0]])vampireAct(g,i,{type:'vote',target:t});assert.equal(g.history.at(-1).eliminated,null);assert.equal(g.phase,'night');assert.equal(g.round,2)});
test('vampires win at parity',()=>{const g=g5();g.alive[4]=false;g.alive[3]=false;reveal(g);vampireAct(g,0,{type:'night-action',target:2});vampireAct(g,1,{type:'night-action',target:1});vampireAct(g,2,{type:'night-action',target:0});assert.equal(g.winner,'vampires')});
test('two vampires can see allies but villagers cannot',()=>{const g=newVampire(8,(a,b)=>b-1);assert.deepEqual(vampireView(g,0).allies,[1]);assert.deepEqual(vampireView(g,4).allies,[])});
