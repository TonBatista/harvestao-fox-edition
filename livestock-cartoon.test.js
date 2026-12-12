import {HORSE_HITCH,CART_DRAWBAR,CART_AXLE_OFFSET} from './horse-cart-physics.js';
import * as T from './three.module.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {pastureModel} from './pasture-models.js';
import {horseModel} from './horse-cart.js';
test('each animal is one welded, grounded and independently articulated drawable',()=>{
 for(const species of ['cow','sheep','horse']){
  const rig=pastureModel(species),twin=pastureModel(species),draw=[];
  rig.root.traverse(o=>{if(o.isMesh)draw.push(o)});
  assert.equal(draw.length,1);
  const [m]=draw;
  assert.ok(m.isSkinnedMesh);
  assert.equal(rig.head.parent,rig.body);
  assert.equal(rig.legs.length,4);
  assert.equal(m.skeleton.bones.length,6);
  const b=new T.Box3().setFromObject(rig.root,true);
  assert.ok(Math.abs(b.min.y)<.001 && b.max.y>.8);
  const g=m.geometry;
  if(species==='sheep'){
   const c=g.attributes.color;for(let j=0;j<c.count;j++)assert.ok(c.getX(j)+.02>=c.getY(j),'wool palette must not wrap to cyan');
  }
  const e=new Map(), neighbors=Array.from({length:g.attributes.position.count},()=>[]);
  for(let i=0;i<g.index.count;i+=3)for(let k=0;k<3;k++){
   const a=g.index.array[i+k],b=g.index.array[i+(k+1)%3],key=Math.min(a,b)+':'+Math.max(a,b);
   e.set(key,(e.get(key)||0)+1); neighbors[a].push(b);neighbors[b].push(a);
  }
  assert.ok([...e.values()].every(n=>n===2));
  const connected=new Set([0]),stack=[0];
  while(stack.length)for(const n of neighbors[stack.pop()])if(!connected.has(n)){connected.add(n);stack.push(n);}
  assert.equal(connected.size,g.attributes.position.count);
  const weights=g.attributes.skinWeight, joints=g.attributes.skinIndex;
  const vertex=Array.from({length:weights.count},(_,i)=>i).find(i=>joints.getZ(i)===2&&weights.getZ(i)>.6&&g.attributes.position.getY(i)<.15);
  assert.notEqual(vertex,undefined);
  const rest=m.getVertexPosition(vertex,new T.Vector3());
  rig.legs[0].rotation.x=.45;rig.root.updateMatrixWorld(true);
  const pose=m.getVertexPosition(vertex,new T.Vector3());
  assert.ok(rest.distanceTo(pose)>.045);
  assert.equal(twin.legs[0].rotation.x,0);
 }
 assert.equal(pastureModel('chicken').legs.length,2);
});
test('horse animation stays independent of compact cart offset',()=>{
 const horse=horseModel();
 horse.animate(.07,1.19);assert.ok(horse.horse.position.y>0);
 assert.equal(horse.cart.position.z,-(HORSE_HITCH+CART_DRAWBAR-CART_AXLE_OFFSET));
});
