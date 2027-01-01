import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {grassMotion,grassUniforms,updateGrassMotion,GRASS_ACTORS,sampleMeadowWind,MEADOW_BREEZE} from './grass-motion.js';
test('shared shader preserves prior foliage, uses a rooted broad wave and local grass contact',()=>{
 const m=new T.MeshStandardMaterial();let prior=0;m.onBeforeCompile=()=>prior++;
 grassMotion(m);grassMotion(m);
 const s={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:''};
 m.onBeforeCompile(s);assert.equal(prior,1);
 assert.match(s.vertexShader,/grassFlex \*= grassFlex/);
 assert.match(s.vertexShader,/grassTransform = modelMatrix \* instanceMatrix/);
 assert.match(s.vertexShader,/grassTransform\[3\]\.xz/);
 assert.match(s.vertexShader,/foxGrassActors\[6\]/);
 assert.match(s.vertexShader,/grassContact\/max\(1\.,grassWeight\)/);
 assert.equal(s.uniforms.foxGrassActors,grassUniforms.foxGrassActors);
 assert.equal(s.uniforms.foxGrassTime,grassUniforms.foxGrassTime);
 assert.equal(grassUniforms.foxGrassActors.value.length,GRASS_ACTORS);
});
test('comfort limits: no reversals, tiny lateral sway, slow long wave even in rain',()=>{
 const w=MEADOW_BREEZE;
 assert.ok(2*Math.PI/w.primaryTime>10);
 let maxSpeed=0,maxNeighbor=0,maxBend=0;
 for(let i=0;i<60;i++)for(let j=0;j<60;j++){
  const x=i*.8,z=j*.6,t=(i+j)*.21,a=sampleMeadowWind(x,z,t,1.32),b=sampleMeadowWind(x,z,t+1/60,1.32),c=sampleMeadowWind(x+.3,z+.3,t,1.32);
  maxSpeed=Math.max(maxSpeed,Math.hypot(a[0]-b[0],a[1]-b[1])*60);
  maxNeighbor=Math.max(maxNeighbor,Math.hypot(a[0]-c[0],a[1]-c[1]));
  maxBend=Math.max(maxBend,Math.hypot(...a));
  assert.ok(a[0]*.84+a[1]*.55>0);
 }
 assert.ok(maxSpeed<.022);assert.ok(maxNeighbor<.006);assert.ok(maxBend<.086);
});
test('moving wake follows without stamping or jumping, relaxes, resets by area, rejects remote sources',()=>{
 const slot=grassUniforms.foxGrassActors.value;
 const run=(x,dt=0,area='farm')=>updateGrassMotion({area,dt,time:4,player:{x,z:0},others:[{x:150,z:0},{x:x+1,z:1,radius:.5}]});
 run(0);run(.4,.1);assert.ok(slot[1].w>0);assert.ok(slot[1].x>0&&slot[1].x<.4);assert.equal(slot[3].x,1.4);
 const old=slot[1].x;run(.41,.02);assert.ok(slot[1].x>=old&&slot[1].x<.41);
 for(let i=0;i<100;i++)run(.41,.03);assert.ok(slot[1].w<.0001);
 run(.8,.1);run(1.2,.1,'village');assert.equal(slot[1].w,0);
 updateGrassMotion({enabled:false,area:'house'});assert.ok(slot.every(p=>p.w===0));assert.equal(grassUniforms.foxGrassWind.value,0);
});
