import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {grassMotion,grassUniforms,updateGrassMotion,GRASS_ACTORS} from './grass-motion.js';
test('shared shaders preserve previous foliage shaders, anchor the grass roots and use a single bounded actor field',()=>{
 const m=new T.MeshStandardMaterial();let prior=0;m.onBeforeCompile=()=>prior++;
 grassMotion(m);grassMotion(m);
 const s={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:''};
 m.onBeforeCompile(s);assert.equal(prior,1);
 assert.match(s.vertexShader,/grassFlex \*= grassFlex/);
 assert.match(s.vertexShader,/grassTransform = modelMatrix \* instanceMatrix/);
 assert.match(s.vertexShader,/foxGrassActors\[6\]/);
 assert.equal(s.uniforms.foxGrassActors,grassUniforms.foxGrassActors);
 assert.equal(s.uniforms.foxGrassTime,grassUniforms.foxGrassTime);
 assert.equal(grassUniforms.foxGrassActors.value.length,GRASS_ACTORS);
});
test('actor wake springs back, only nearby actors enter the field, and area change clears the old wake',()=>{
 const slot=grassUniforms.foxGrassActors.value;
 const run=(x,dt=0,area='farm')=>updateGrassMotion({area,dt,time:4,player:{x,z:0},others:[{x:150,z:0},{x:x+1,z:1,radius:.5}]});
 run(0);run(.4,.1);assert.ok(slot[1].w>0);assert.equal(slot[1].x,0);assert.equal(slot[3].x,1.4);
 run(.4,1.5);assert.equal(slot[1].w,0);
 run(.8,.1);run(1.2,.1,'village');assert.equal(slot[1].w,0);
 updateGrassMotion({enabled:false,area:'house'});assert.ok(slot.every(p=>p.w===0));assert.equal(grassUniforms.foxGrassWind.value,0);
});
