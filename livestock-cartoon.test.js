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

test('barn mammals shrink uniformly by 20% without affecting horse or poultry',async()=>{
 const {bodyRadius,herdNavigationRadius}=await import('./transport-rules.js');
 const {createTractor}=await import('./tractor-art.js');
 for(const [species,variant,radius,nav] of [['cow','',.816,.3655],['cow','bull',.96,.43],['sheep','',.65,.32],['horse','',null,null],['chicken','',.34,.26]]){
  const rig=pastureModel(species,variant),factor=['cow','sheep'].includes(species)?.8:1;
  const measure=()=>{rig.root.updateMatrixWorld(true);return new T.Box3().setFromObject(rig.root,true)};
  const actual=measure(),scale=rig.root.scale.x;
  rig.root.scale.setScalar(1);const baseline=measure(),a=actual.getSize(new T.Vector3()),b=baseline.getSize(new T.Vector3());
  assert.equal(scale,factor);
  for(const axis of ['x','y','z'])assert.ok(Math.abs(a[axis]/b[axis]-factor)<1e-5,species+' '+axis);
  assert.ok(Math.abs(actual.min.y-baseline.min.y*factor)<1e-5);
  if(radius!==null){const id=variant==='bull'?'amora':species==='cow'?'mimosa':species==='sheep'?'nuvem':'pipoca';assert.ok(Math.abs(bodyRadius(id)-radius*factor)<1e-9);assert.ok(Math.abs(herdNavigationRadius(id)-nav*factor)<1e-9)}
 }
 const tractor=createTractor();
 for(const [species,kind,expected] of [['cow','bull',.72],['cow','',.72],['sheep','',.72],['chicken','',.9]]){
  tractor.setCargo({species,kind,id:species+kind});
  const cargo=tractor.trailer.children.find(o=>Math.abs(o.position.y-.52)<1e-8&&o.children.length===1);
  assert.ok(cargo);assert.ok(Math.abs(cargo.children[0].scale.x-expected)<1e-9);
 }
});
