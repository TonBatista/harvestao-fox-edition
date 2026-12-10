import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {paintPlotMicroScenery} from './field-diorama.js';
const sample=(p,x,z)=>{const group=new T.Group(); const count=paintPlotMicroScenery(group,p,x,z);return {count,items:group.children};};
test('scenery only decorates empty untilled cells, never a crop or resource',()=>{
 for(const props of [{tilled:true},{crop:'turnip'},{obstacle:'stone'},{obstacle:'weed'}]){
  const {count,items}=sample({x:2,z:6,...props},6,8);
  assert.equal(count,0);assert.equal(items.length,0);
 }
});
test('seeded grass and blossoms are bounded per cell and deterministic',()=>{
 let found=0;
 for(let x=0;x<14;x++)for(let z=0;z<13;z++){
  const a=sample({x,z},x*1.25,z*1.25);
  const b=sample({x,z},x*1.25,z*1.25);
  assert.equal(a.count,a.items.length);assert.equal(a.count,b.count);assert.ok(a.count<=17);
  for(let i=0;i<a.count;i++){
   const p=a.items[i].position;
   assert.deepEqual(p.toArray(),b.items[i].position.toArray());
   assert.ok(Math.abs(p.x-x*1.25)<.7&&Math.abs(p.z-z*1.25)<.7);
   if(p.y>.15)found++;
  }
 }
 assert.ok(found>8);
});
