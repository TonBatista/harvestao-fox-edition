import test from 'node:test';
import assert from 'node:assert/strict';
import {cropBlocksPassage,frontTile,freshState,harvestTarget,pick,ship,TILE} from './simulation.js';
import {MAIN_FIELD,isPlantablePlot} from './cultivation-layout.js';
import {farmObject,farmPoint} from './farm-customization.js';

function scene(){
 const s=freshState(false),x=18,z=25;
 const plot=(c,r)=>s.plots[r*MAIN_FIELD.cols+c];
 const crop=plot(x,z);assert.ok(isPlantablePlot(crop,MAIN_FIELD,s));Object.assign(crop,{crop:'turnip',age:4,tilled:true,obstacle:null});
 Object.assign(s.player,{x:MAIN_FIELD.x+x*TILE,z:MAIN_FIELD.z+z*TILE,angle:0});
 return {s,crop,plot,x,z};
}
test('hand harvest detects ripe produce on an adjacent side and reports its actual plot',()=>{
 const {s,crop,x,z}=scene(); s.player.x-=.95; s.player.z+=.55;
 assert.notEqual(frontTile(s),crop);
 assert.equal(harvestTarget(s),crop);
 const r=pick(s);assert.equal(r.xpAction,'harvest');assert.deepEqual(r.harvestPlot,{x,z});assert.equal(s.held,'turnip');assert.equal(crop.crop,null);
 assert.equal(pick(s).changed,undefined);
});
test('facing a ripe plot stays more intentional than a closer diagonal; no remote pickup',()=>{
 const {s,crop,plot,x,z}=scene();s.player.z-=1.1;
 const alt=plot(x+1,z-1);assert.ok(isPlantablePlot(alt,MAIN_FIELD,s));Object.assign(alt,{crop:'potato',age:7,tilled:true});
 s.player.x+=.25;
 assert.equal(harvestTarget(s),crop);
 s.player.x-=5;
 assert.equal(harvestTarget(s),null);assert.equal(pick(s).changed,undefined);
});
test('short circular plant collision opens row corners but leaves obstacles and mounted clearance unchanged',()=>{
 const {crop}=scene();
 assert.equal(cropBlocksPassage(crop,.29,.10),false);assert.equal(cropBlocksPassage(crop,.2,0),true);
 assert.equal(cropBlocksPassage(crop,.35,.35),false);assert.equal(cropBlocksPassage(crop,.35,.35,{mounted:true}),true);
 assert.equal(cropBlocksPassage({obstacle:'stone'},.35,.35),true);assert.equal(cropBlocksPassage({obstacle:'weed'},.35,.35,{cutting:true}),false);
 assert.equal(cropBlocksPassage({...crop,age:1},0,0),false);
});
test('shipping center stays centered when the saved box rotates, and items are paid normally',()=>{
 const {s}=scene(),box=farmObject(s,'shipping');Object.assign(box,{x:3,z:-18,angle:Math.PI/2});
 const center=farmPoint(s,'shipping');assert.deepEqual(center,{x:3,z:-18});
 for(const [dx,dz] of [[-.9,0],[.9,0],[0,-.9],[0,.9]]){
  Object.assign(s.player,{x:center.x+dx,z:center.z+dz});
  s.held='turnip';assert.equal(ship(s).shipped,true);assert.equal(s.held,null);
 }
 assert.equal(s.shipping,4*60);
});
