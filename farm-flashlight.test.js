import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {flashlightFrame,createFarmFlashlight} from './farm-flashlight.js';
import {normalizeEquippedTool,packedTools,setToolPacked} from './tool-loadout.js';

test('flashlight faces forward and gets stronger smoothly at night',()=>{
 const frame=(minutes,angle=0,indoors=false)=>flashlightFrame({x:3,z:4,angle,minutes,indoors});
 assert.ok(Math.abs(frame(1200,Math.PI/2).fx-1)<1e-8);
 assert.ok(Math.abs(frame(1200,Math.PI/2).fz)<1e-8);
 assert.ok(frame(1200).strength>frame(1080).strength);
 assert.ok(frame(1220).strength<frame(1360).strength);
 assert.ok(frame(1200,0,true).reach<frame(1200).reach);
});
test('old tool loadouts get a lantern once, without overriding later choices',()=>{
 const state={packedTools:['hoe','camera'],tool:'camera'};
 assert.equal(normalizeEquippedTool(state),'camera');
 assert.ok(packedTools(state).includes('flashlight'));
 assert.ok(setToolPacked(state,'flashlight',false));
 normalizeEquippedTool(state);
 assert.deepEqual(packedTools(state),['hoe','camera']);
 assert.ok(packedTools({}).includes('flashlight'));
});
test('render objects light the scene, follow terrain and hide when toggled off',()=>{
 const scene=new T.Scene(),f=createFarmFlashlight(T,scene);
 const beam=scene.getObjectByName('fox-flashlight-footprint');
 const spot=scene.children.find(x=>x.isSpotLight);
 const args={x:2,z:3,angle:Math.PI/2,minutes:1200,area:'farm',height:(x,z)=>.1*x};
 f.update({...args,on:true});
 assert.equal(beam.visible,true);
 assert.ok(spot.intensity>0);
 assert.ok(spot.target.position.x>spot.position.x);
 const ps=beam.geometry.attributes.position;
 assert.ok(Math.abs(ps.getY(0)-(.1*ps.getX(0)+.03))<1e-5);
 f.update({...args,on:false});
 assert.equal(beam.visible,false);
 assert.equal(spot.intensity,0);
});
