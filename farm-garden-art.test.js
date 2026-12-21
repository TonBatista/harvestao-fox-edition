import {districts,valleyHeight} from './v5-layout.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenRelief,laneCoverage,makeEntranceGarden} from './farm-garden-art.js';
const lane=(x,z,w,d,a=0)=>({x,z,w,d,c:Math.cos(a),s:Math.sin(a)});
test('continuous garden lanes feather at corners without seams at joins',()=>{
 const lanes=[lane(0,0,8,2),lane(3.25,1,1.5,3.6)];
 assert.equal(laneCoverage(3.25,0,lanes),1);
 assert.equal(laneCoverage(3.25,2.1,lanes),1);
 assert.equal(laneCoverage(-4,-1,lanes),0);
 assert.equal(laneCoverage(-6,-2,lanes),0);
 assert.equal(laneCoverage(3.25,0,lanes.reverse()),1);
 assert.equal(laneCoverage(2,0,[lane(0,0,1,8,Math.PI/2)]),1);
});
test('new banks do not enter the traversable farm or block the gate',()=>{
 for(let z=-25;z<-6;z+=.25) {
  assert.equal(gardenRelief(26,z),0);
  if(Math.abs(z+15)<2.27)assert.equal(gardenRelief(29.2,z),0);
 }
 // The connected valley removed the old raised block. Match the actual terrain at the seam.
 assert.equal(gardenRelief(29.2,-20),valleyHeight(29.2+districts.farm[0],-20+districts.farm[1]));
 const root=makeEntranceGarden({x:24.9,z:-15});
 const tufts=root.getObjectByName('sculpted-meadow-verges');
 assert.ok(tufts.count>600);
 assert.ok(tufts.instanceMatrix.array.every(Number.isFinite));
});
