import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {createHorsePerformance} from './horse-performance.js';
import {createHorseCart,OWNED_HORSE_SCALE,HORSE_SEAT} from './horse-cart.js';
import {economyState} from './rural-economy.js';
import {terrainHeight} from './valley-terrain.js';

test('mounted forward has a leading leg and suspension; reverse and dismounted do not gallop',()=>{
 const frame={legs:[0,0,0,0]},advance=createHorsePerformance();
 let stagger=0,rise=0;
 for(let i=0;i<120;i++){
  advance(1/60,{mounted:true,moving:true},frame);
  stagger=Math.max(stagger,Math.abs(frame.legs[0]-frame.legs[2]));
  rise=Math.max(rise,frame.bob);
 }
 assert.ok(stagger>.22&&rise>.06);
 for(const state of [{mounted:true,moving:true,reverse:true},{mounted:false,moving:true}]){
  for(let i=0;i<75;i++)advance(1/60,state,frame);
  assert.ok(frame.weight<.001);
 }
});
test('airborne sequence tucks the forelegs, extends to land, and tracks horse elevation at the saddle',()=>{
 const state={player:{x:0,z:0}};
 const h=economyState(state).horse;Object.assign(h,{x:4,z:-3,angle:1.15,cart:false});
 const cart=createHorseCart(new T.Scene(),state);
 const mesh=cart.horse.children.find(o=>o.isSkinnedMesh);
 const leg=mesh.skeleton.bones[2];
 cart.update(1/60,'farm',true,true,0,true,null,{jump:.41,height:.73});
 assert.ok(leg.rotation.x>.65);
 cart.horse.updateWorldMatrix(true,false);
 const absolute=cart.horse.localToWorld(new T.Vector3(0,HORSE_SEAT.y,HORSE_SEAT.z));
 const saddle=cart.driverPose;
 assert.ok(Math.abs(absolute.x-saddle.x)<1e-6&&Math.abs(absolute.z-saddle.z)<1e-6);
 assert.ok(Math.abs(absolute.y-saddle.y-HORSE_SEAT.pelvis-terrainHeight('farm',h.x,h.z))<1e-6);
 assert.ok(cart.horse.position.y>.69);
 cart.update(1/60,'farm',true,true,0,true,null,{jump:.77,height:.30});
 assert.ok(leg.rotation.x<-.35);
 for(let i=0;i<90;i++)cart.update(1/60,'farm',true,false,i/60,true,null,{});
 assert.ok(Math.abs(cart.horse.position.y)<.001);
 assert.equal(cart.horse.scale.x,OWNED_HORSE_SCALE);
});
