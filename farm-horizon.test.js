import test from 'node:test';
import assert from 'node:assert/strict';
import {farmHorizonHeight,makeFarmHorizon} from './farm-horizon.js';
test('horizon sculpt leaves all playable farmland and gate thresholds clear',()=>{
 for(let x=-22;x<=28;x++)for(let z=-28;z<=28;z++)
  assert.equal(farmHorizonHeight(x,z),-.25);
 assert.ok(farmHorizonHeight(40,-31)>farmHorizonHeight(40,-15));
 assert.ok(farmHorizonHeight(-21,-43)>5);
});
test('terrain mesh includes positive relief outside the farm and one season-aware draw',()=>{
 const far=makeFarmHorizon(),g=far.root.children[0].geometry;
 assert.equal(far.root.children.length,1);
 assert.equal(g.attributes.position.count,g.attributes.color.count);
 assert.ok(g.attributes.position.array.every(Number.isFinite));
 far.setSeason(3);
 assert.notEqual(far.root.children[0].material.color.getHexString(),'ffffff');
});
