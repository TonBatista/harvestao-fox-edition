import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {makeOrchardTree} from './farm-orchard-art.js';
import {makeFieldWell} from './farm-masonry-art.js';
test('orchard geometry preserves pigmented volumes and bounds',()=>{
 for(const s of [-808.2,13,52.5]){
  const plant=makeOrchardTree(s),a=new T.Box3().setFromObject(plant);
  assert.ok(a.min.y>-.12&&a.max.y>3.1&&a.max.y<4.8);
  const crown=plant.children.filter(m=>m.material.userData.seasonSurface==='leaf'&&!m.isInstancedMesh);
  assert.equal(crown.length,5);
  assert.ok(crown.every(m=>m.geometry.attributes.color.array.every(Number.isFinite)));
  assert.ok(crown.every(m=>m.castShadow&&m.receiveShadow));
 }
});
test('well includes open water, hand-set masonry and preserves its fixed working footprint',()=>{
 const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 const well=makeFieldWell(),bounds=new T.Box3().setFromObject(well);
 assert.ok(bounds.min.x>=-1.05&&bounds.max.x<=1.05);
 assert.ok(bounds.min.z>=-1.10&&bounds.max.z<=1.10);
 const ring=well.children.find(x=>x.geometry.hasAttribute('color'));
 const pos=ring.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){assert.ok(Math.hypot(pos.getX(i),pos.getZ(i))>.55&&pos.getY(i)>=-.035);}
 assert.ok(well.children.some(m=>m.geometry.type==='CircleGeometry'&&m.position.y>.3));
});
test('occlusion fades only foliage that really lies in the camera ray',async()=>{
 const {orchardOccluderAlpha:o}=await import('./orchard-occlusion.js');
 const subject={x:0,y:1,z:0},towardCamera=new T.Vector3(0,0,1);
 assert.equal(o(towardCamera,{x:0,y:1,z:-1,radius:1},subject),1);
 assert.equal(o(towardCamera,{x:0,y:1,z:2,radius:1},subject),.26);
 assert.equal(o(towardCamera,{x:2,y:1,z:2,radius:1},subject),1);
});
