import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {newCartoonDog,newCartoonFarmPet} from './pet-cartoon-art.js';
import {createFarmPets} from './farm-pets.js';
import {createCompanionDog} from './companion-dog.js';

test('all five decimated species have one closed, outward-facing, bounded skinned shell',()=>{
 for(const id of ['dog','chicken','duck','pig','rooster']){
  const a=id==='dog'?newCartoonDog():newCartoonFarmPet(id);
  const {mesh}=a,g=mesh.geometry;
  const surfaces=[];a.root.traverse(o=>{if(o.geometry?.attributes.color)surfaces.push(o)});
  assert.deepEqual(surfaces,[mesh]);assert.equal(mesh.isSkinnedMesh,true);
  assert.equal(g.attributes.position.count,2102);assert.equal(g.index.count/3,4200);
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  const {position,skinIndex,skinWeight}=g.attributes,edge=new Map(),neighbors=Array.from({length:position.count},()=>[]),index=g.index.array;
  let volume=0;const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
  for(let j=0;j<index.length;j+=3){
   const x=index[j],y=index[j+1],z=index[j+2];A.fromBufferAttribute(position,x);B.fromBufferAttribute(position,y);C.fromBufferAttribute(position,z);
   volume+=A.dot(B.cross(C))/6;
   for(const [u,v] of [[x,y],[y,z],[z,x]]){const k=Math.min(u,v)*position.count+Math.max(u,v);edge.set(k,(edge.get(k)||0)+1);neighbors[u].push(v);neighbors[v].push(u)}
  }
  assert.ok(volume>.05);assert.ok([...edge.values()].every(n=>n===2));
  const seen=new Set([0]),todo=[0];while(todo.length)for(const v of neighbors[todo.pop()])if(!seen.has(v)){todo.push(v);seen.add(v)}
  assert.equal(seen.size,position.count);
  for(let i=0;i<position.count;i++){let sum=0;for(let k=0;k<4;k++){assert.ok(skinIndex.array[i*4+k]<mesh.skeleton.bones.length);sum+=skinWeight.array[i*4+k]}assert.ok(Math.abs(sum-1)<.0001)}
  assert.equal(a.legs.length,['dog','pig'].includes(id)?4:2);
  const pose=i=>mesh.getVertexPosition(i,new T.Vector3()),low=[],upper=[];
  for(let i=0;i<position.count;i++)(position.getY(i)<.12?low:upper).push([i,pose(i)]);
  a.legs[0].rotation.x=.45;a.head.rotation.y=.16;a.tail.rotation.y=.28;a.root.updateMatrixWorld(true);
  assert.ok(low.some(([i,v])=>pose(i).distanceTo(v)>.015),id+' step');
  assert.ok(upper.some(([i,v])=>pose(i).distanceTo(v)>.015),id+' sculpt deformation');
  a.disposeArt();mesh.material.dispose();g.dispose();a.shadowMaterial?.dispose();
 }
});
test('painted farm pets retain names, affection, area behavior and disposal',()=>{
 const sc=new T.Scene(),save={farmPets:{pig:{name:'Pingo Jr.',affection:9}}},pets=createFarmPets(sc,save);
 assert.ok(pets.travel({area:'farm',player:{x:0,z:0}}));assert.equal(pets.soundTargets.length,4);
 assert.ok(pets.pet('pig').changed);assert.equal(save.farmPets.pig.name,'Pingo Jr.');assert.equal(save.farmPets.pig.affection,11);
 for(let i=0;i<60;i++)pets.update(1/60);
 assert.ok(!pets.travel({area:'house',indoors:true}));assert.equal(pets.soundTargets.length,0);
 pets.dispose();assert.equal(sc.children.length,0);
});
test('Caramelo coat switches recolor only the current shell; travel and sleep keep same character',()=>{
 const sc=new T.Scene(),save={companion:{name:'Tico',coat:'caramel'}},dog=createCompanionDog(sc,save),player={x:0,z:0,angle:0};
 assert.ok(dog.travel({player,area:'farm'}));
 const mesh=dog.root.getObjectByName('dog-sculpture'),vertices=mesh.geometry.attributes.color;
 const base=vertices.array.slice();const previous=new Set();
 for(const coat of ['brown','black','blackWhite','whiteBlack']){
  save.companion.coat=coat;dog.update(1/60,{player,area:'farm'});assert.equal(dog.status.coat,coat);
  assert.notDeepEqual(base,vertices.array);previous.add(Buffer.from(vertices.array.buffer).toString('base64'));
 }
 assert.equal(previous.size,4);
 save.companion.coat='caramel';dog.update(1/60,{player,area:'farm'});assert.deepEqual(base,vertices.array);
 assert.ok(dog.whistle());dog.travel({player,area:'house'});assert.equal(dog.status.name,'Tico');
 assert.strictEqual(dog.root.getObjectByName('dog-sculpture'),mesh);
 dog.sleepPose(.2,'sleep');dog.endSleep();assert.equal(dog.status.mode,'following');
 dog.dispose();assert.equal(sc.children.length,0);
});
