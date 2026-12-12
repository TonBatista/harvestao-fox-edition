import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState,ship} from './simulation.js';
import {farmFootprints,farmObject,SHIPPING_BOX_SCALE} from './farm-customization.js';

test('smaller shipping box preserves its saved pose and normal sale value',()=>{
  const s=freshState(false);
  Object.assign(farmObject(s,'shipping'),{x:3,z:-18,angle:Math.PI/2});
  const bin=farmFootprints(s).find(p=>p.farmObject==='shipping');
  assert.equal(SHIPPING_BOX_SCALE,.5);
  assert.deepEqual([bin.x,bin.z,bin.angle,bin.w,bin.d],[3,-18,Math.PI/2,.9,.65]);
  s.held='turnip';
  const money=s.money;
  assert.equal(ship(s).shipped,true);
  assert.equal(s.shipping,60);
  assert.equal(s.money,money);
});
