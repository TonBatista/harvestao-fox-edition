import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {makeFarmArch} from './farm-arch-art.js';
import {createFarmEntrance} from './farm-entrance.js';
import {FARM_GATES} from './farm-customization.js?v=0.56.0';
const canvas={getContext(){return new Proxy({},{get:()=>()=>{},set:()=>true});}};
globalThis.document={createElement(){return {...canvas}}};
test('the arch adds depth without adding ground obstructions or narrowing the gateway',()=>{
 const arch=makeFarmArch(),solid=arch.children.filter(m=>m.castShadow);
 assert.equal(solid.length,13);
 for(const block of solid){
  const b=new T.Box3().setFromObject(block);
  assert.ok([b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].every(Number.isFinite));
  const p=block.geometry.attributes.position,v=new T.Vector3();for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(block.matrixWorld);assert.ok(Math.abs(v.z)>=1.48||v.y>3.88);}
  assert.ok(b.max.x-b.min.x<1.01);
 }
 const {colliders,root,updateArch}=createFarmEntrance();
 assert.equal(colliders.length,6);
 assert.ok(colliders.every(c=>Math.abs(c.z-FARM_GATES.village.z)>1));
 assert.equal(root.name,'farm-entrance-static');
 const trimmed=root.getObjectByName('farm-reference-arch').children;
 assert.ok(updateArch(FARM_GATES.village.x-1,FARM_GATES.village.z,true));
 assert.ok(trimmed.every(o=>o.material.transparent&&!o.material.depthWrite&&!o.castShadow));
 assert.ok(updateArch(FARM_GATES.village.x-8,FARM_GATES.village.z,true));
 assert.ok(trimmed.some(o=>o.castShadow));
 assert.ok(trimmed.every(o=>o.material.depthWrite&&!o.material.transparent));

});
