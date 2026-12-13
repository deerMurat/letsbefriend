
import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,roll,move,legal,cell,TRACK} from '../shared/ludo.js';
test('no six advances turn',()=>{const g=newGame(2);roll(g,0,3);assert.equal(g.turn,1);assert.equal(g.dice,null)});
test('six enters and grants bonus',()=>{const g=newGame(2);roll(g,0,6);assert.deepEqual(legal(g),[0,1,2,3]);move(g,0,0);assert.equal(g.pawns[0][0],0);assert.equal(g.turn,0)});
test('invalid actor and move',()=>{const g=newGame(2);assert.throws(()=>roll(g,1,6));roll(g,0,6);assert.throws(()=>move(g,0,9))});
test('capture',()=>{const g=newGame(2);g.pawns[0][0]=13;g.pawns[1][0]=1;roll(g,0,1);move(g,0,0);assert.equal(g.pawns[1][0],-1);assert.equal(g.turn,0)});
test('exact finish',()=>{const g=newGame(2);g.pawns[0]=[56,56,56,55];roll(g,0,2);assert.equal(g.turn,1);g.turn=0;roll(g,0,1);move(g,0,3);assert.equal(g.winner,0)});
test('board coordinates',()=>{assert.equal(new Set(TRACK.map(String)).size,52);for(let c=0;c<4;c++)for(let p=-1;p<=56;p++){const [x,y]=cell(c,p);assert.ok(x>=0&&x<=14&&y>=0&&y<=14)}});
