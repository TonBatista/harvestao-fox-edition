import {capeZ} from './survey7.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareSanta7} from './santa7-migration.js';
import {shorePassages,headlandHeight} from './headland.js';
import {colliderContains} from './scene-collisions.js';
test('old indoor and outdoor saves survive repeat migration and rollback',()=>{
 for(const region of ['residentHome','farm','beach','barn','lighthouseUpper']){
 const data={region,player:{x:1,z:2},residentHome:'caio',inventory:['strawberry'],coins:500,animals:[1,2],pickup:{cargo:['cow']},plots:[{seed:'corn'}],gathered:{'rural-economy':{horse:{x:8,z:1}}}};
 const copy=structuredClone(data),storage=new Map();storage.getItem=k=>storage.get(k)??null;storage.setItem=storage.set;
 prepareSanta7(data,storage,'test');const first=structuredClone(data);
 prepareSanta7(data,storage,'test');assert.deepEqual(first,data);
 assert.deepEqual(JSON.parse(storage.get('test-before-santa7')),copy);
 if(region==='residentHome'){assert.equal(data.residentHomeArea,'lake');delete data.residentHomeArea;delete data.residentHomeDoor}
 delete data.santa7;assert.deepEqual(data,copy);
 }
});
test('walkable neck from dry beach to door, off-axis sea remains closed',()=>{
 const water={x:8,z:capeZ,w:18,d:12,passages:shorePassages};
 for(let x=0;x<9.4;x+=.05){
 assert.ok(!colliderContains(water,x,capeZ,.32));
 assert.ok(colliderContains(water,x,capeZ+4,.32));
 assert.ok(headlandHeight(x,capeZ)>.03);
 }
});
import {checkOldParking} from './santa7-parked.js';
test('old parked vehicles move out of a new wall once, without changing contents',()=>{
 const s={pickup:{x:11,z:-9,angle:0,area:'beach',bed:['morango']},tractor:{x:15,z:11,area:'lake',angle:0,trailer:true,trailerX:15,trailerZ:8,gas:32},gathered:{'rural-economy':{horse:{x:7,z:-26,area:'lake'}}}};
 const m=new Map;
 prepareSanta7(s,{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},'t');
 for(const id of ['beach','lake'])checkOldParking(s,{id,bounds:[-50,50,-38,51],colliders:[{x:11,z:-9,r:1.12},{x:15,z:11,w:4,d:9},{x:7,z:-26,w:4,d:4}]});
 assert.equal(s.santa7Pending,undefined);
 assert.ok(Math.hypot(s.pickup.x-11,s.pickup.z+9)>1.12);
 assert.deepEqual(s.pickup.bed,['morango']);assert.equal(s.tractor.gas,32);
 assert.equal(s.tractor.x,s.tractor.trailerX);assert.equal(s.tractor.z-s.tractor.trailerZ,3);
 assert.ok(Math.hypot(s.gathered['rural-economy'].horse.x-7,s.gathered['rural-economy'].horse.z+26)>2);
});
