
import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,roll,move,legal,cell,TRACK,LANES,layout,botChoice,homeCount} from '../shared/ludo.js';
test('no six advances turn',()=>{const g=newGame(2);roll(g,0,3);assert.equal(g.turn,1);assert.equal(g.lastRoll,3)});
test('six enters and grants bonus',()=>{const g=newGame(2);roll(g,0,6);assert.deepEqual(legal(g),[0,1,2,3]);move(g,0,0);assert.equal(g.pawns[0][0],0);assert.equal(g.turn,0)});
test('invalid actor and move',()=>{const g=newGame(2);assert.throws(()=>roll(g,1,6));roll(g,0,6);assert.throws(()=>move(g,0,9))});
test('capture',()=>{const g=newGame(2);g.pawns[0][0]=10;g.pawns[1][0]=1;roll(g,0,1);move(g,0,0);assert.equal(g.pawns[1][0],-1);assert.equal(g.turn,0)});
test('safe start',()=>{const g=newGame(2);g.pawns[0][0]=9;g.pawns[1][0]=0;roll(g,0,1);move(g,0,0);assert.equal(g.pawns[1][0],0)});
test('four distinct home positions win',()=>{const g=newGame(2);g.pawns[0]=[43,42,41,39];roll(g,0,1);move(g,0,3);assert.equal(g.winner,0);assert.equal(homeCount(g,0),4)});
test('home route blocks passing and overshooting',()=>{const g=newGame(2);g.pawns[0]=[43,40,39,-1];roll(g,0,2);assert.deepEqual(legal(g),[1])});
test('reference board has 40 unique loop cells and 16 distinct home cells',()=>{assert.equal(new Set(TRACK.map(String)).size,40);assert.equal(new Set([...TRACK,...LANES.flat()].map(String)).size,56);for(let c=0;c<4;c++)for(let p=-1;p<=43;p++){const [x,y]=cell(c,p);assert.ok(x>=0&&x<=10&&y>=0&&y<=10);if(p>=0&&p<43){const [nx,ny]=cell(c,p+1);assert.equal(Math.abs(x-nx)+Math.abs(y-ny),1)}}});
test('overlapping pawns are distinct',()=>{const g=newGame(4);g.pawns[0]=[0,0,0,0];const positions=layout(g.pawns)[0];assert.equal(new Set(positions.map(p=>p.x+','+p.z)).size,4)});
test('bots prefer capture and make legal moves',()=>{const g=newGame(2);g.pawns[0]=[10,2,-1,-1];g.pawns[1][0]=1;roll(g,0,1);assert.equal(botChoice(g,'normal',()=>0),0);for(const d of ['easy','normal','hard'])assert.ok(legal(g).includes(botChoice(g,d,()=>.5)))});
test('seeded full games terminate with distinct home cells',()=>{let seed=77;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let n=2;n<=4;n++){for(let t=0;t<8;t++){const g=newGame(n);let steps=0;while(g.winner===null&&steps++<30000){const actor=g.turn;if(g.dice===null)roll(g,actor,1+Math.floor(rng()*6));else move(g,actor,botChoice(g,['easy','normal','hard'][actor%3],rng))}assert.ok(g.winner!==null);assert.equal(new Set(g.pawns[g.winner]).size,4);assert.equal(homeCount(g,g.winner),4)}}});
