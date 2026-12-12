import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCoop} from './region-coop.js';
import {buildToolRoom} from './tool-room.js';
import {addHorseFacilities} from './village-services.js';
import {prepareInteriorFurniture} from './interior-furniture.js';
import {colliderContains} from './scene-collisions.js';
import {economyState} from './rural-economy.js';
import {BAG_CAPACITY,freshState,validSave,retrieveNext} from './simulation.js';
import {heldArtId,stationAction,stationDistance,useStation} from './station-controls.js';

const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:t=>({width:String(t).length*8})},{get:(o,k)=>o[k]||(()=>{})});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
function setup(id,s){const r=id==='coop'?buildCoop(s):buildToolRoom(s);if(id==='toolroom')addHorseFacilities(r,s);prepareInteriorFurniture(r,s);return r}
function checkAround(item,point){
 let t=item.collider;
 const a=t.angle||0;
 for(const [x,z] of [[t.w/2+.4,0],[-t.w/2-.4,0],[0,t.d/2+.4],[0,-t.d/2-.4]]){
  const sx=t.x+x*Math.cos(a)+z*Math.sin(a),sz=t.z-x*Math.sin(a)+z*Math.cos(a);
  assert.equal(colliderContains(t,sx,sz,.23),false);
  assert.ok(Math.abs(stationDistance(point,sx,sz)-.4)<1e-7);
 }
}
test('Both real toolroom stations move and persist with solid, signs and interaction ranges',()=>{
 const state=freshState(); Object.assign(economyState(state).machines,{mayo:true,cheese:true});
 for(const [kind,x,z] of [['mayo',1.7,0],['cheese',-1.6,-.85]]){
  let r=setup('toolroom',state), item=r.furniture.items.find(i=>i.id==='product-machine-'+kind);
  assert.ok(item);assert.equal(item.node.parent,r.dynamic);
  const point=item.points[0].point; checkAround(item,point);
  assert.ok(r.furniture.fits(item,x,z,null,Math.PI/2));
  r.furniture.move(item,x,z,Math.PI/2);r.furniture.commit(item);
  assert.deepEqual([point.x,point.z],[x,z]);checkAround(item,point);
  assert.ok(Math.abs(point.sign.x-x-.5)<1e-7);assert.equal(point.sign.rotation,Math.PI/2);
  r=setup('toolroom',state);item=r.furniture.items.find(i=>i.id==='product-machine-'+kind);
  assert.deepEqual([item.node.position.x,item.node.position.z,item.node.rotation.y],[x,z,Math.PI/2]);
 }
 assert.ok(validSave(state));
});
test('Real coop feed box shrinks, restores old layouts and works from all sides after moving',()=>{
 const state=freshState(),legacy='-3.750:-0.350:1.430:1.200';
 state.interiorLayout={'coop:main:':{[legacy]:{x:0,z:-.2,angle:Math.PI/2}}};
 let r=setup('coop',state),item=r.furniture.items.find(i=>i.id==='coop-feed-chest');
 assert.ok(item);assert.equal(item.node.position.x,0);assert.ok(item.node.scale.x<1.29);
 let point=item.points[0].point;checkAround(item,point);
 assert.ok(r.furniture.fits(item,2.7,-.4,null,0));
 r.furniture.move(item,2.7,-.4,0);r.furniture.commit(item);
 r=setup('coop',state);item=r.furniture.items.find(i=>i.id==='coop-feed-chest');point=item.points[0].point;
 assert.deepEqual([point.x,point.z],[2.7,-.4]);checkAround(item,point);
 assert.ok(useStation(state,point).changed);assert.equal(state.held,'chickenFeed');
 assert.ok(useStation(state,point).changed);assert.equal(state.held,null);
 assert.equal(state.inventory.at(-1),'chickenFeed');
});
test('Process, display, store and retrieve both graded products without leaving a machine',()=>{
 const state=freshState();Object.assign(economyState(state).machines,{mayo:true,cheese:true});
 for(const [kind,raw] of [['mayo','egg'],['cheese','milk']]){
  const point={type:'productMachine',data:{kind}};
  state.held=raw;assert.ok(stationAction(state,point));assert.ok(useStation(state,point).changed);
  const product=state.held;assert.equal(heldArtId(product),kind);assert.equal(stationAction(state,point),null);
  assert.ok(useStation(state,point).changed);assert.equal(state.held,null);
  assert.ok(retrieveNext(state).changed);assert.equal(state.held,product);state.held=null;
 }
 state.inventory=Array(BAG_CAPACITY).fill('egg');state.held='mayo:quality:1';
 assert.ok(!useStation(state,{type:'productMachine',data:{kind:'mayo'}}).changed);
 assert.equal(state.held,'mayo:quality:1');assert.equal(heldArtId('mayo:quality:2'),'mayo');assert.equal(heldArtId('cheese:quality:2'),'cheese');
});
