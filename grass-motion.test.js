import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {grassMotion,grassUniforms,updateGrassMotion,GRASS_ACTORS,sampleMeadowWind,sampleMeadowFront,MEADOW_BREEZE,MEADOW_FRONT} from './grass-motion.js';
test('shared shader preserves prior foliage, uses a rooted broad wave and local grass contact',()=>{
 const m=new T.MeshStandardMaterial();let prior=0;m.onBeforeCompile=()=>prior++;
 grassMotion(m);grassMotion(m);
 const s={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <lights_fragment_end>'};
 m.onBeforeCompile(s);assert.equal(prior,1);
 assert.match(s.vertexShader,/grassFlex \*= grassFlex/);
 assert.match(s.vertexShader,/grassTransform = modelMatrix \* instanceMatrix/);
 assert.match(s.vertexShader,/grassTransform\[3\]\.xz/);
 assert.match(s.vertexShader,/foxGrassActors\[6\]/);
 assert.match(s.vertexShader,/grassContact\/max\(1\.,grassWeight\)/);
 assert.match(s.vertexShader,/grassWindPosition\+=foxGrassOrigin/);
 assert.match(s.fragmentShader,/reflectedLight\.directSpecular/);
 assert.match(s.fragmentShader,/vFoxGrassFront\*vFoxGrassTip\*foxGrassSun/);
 assert.match(s.fragmentShader,/foxLit/);
 assert.equal(s.uniforms.foxGrassActors,grassUniforms.foxGrassActors);
 assert.equal(s.uniforms.foxGrassTime,grassUniforms.foxGrassTime);
 assert.equal(grassUniforms.foxGrassActors.value.length,GRASS_ACTORS);
});
test('comfort limits: no reversals, tiny lateral sway, slow long wave even in rain',()=>{
 const w=MEADOW_BREEZE;
 assert.ok(2*Math.PI/w.primaryTime>10);
 let maxSpeed=0,maxNeighbor=0,maxBend=0;
 for(let i=0;i<60;i++)for(let j=0;j<60;j++){
  const x=i*.8,z=j*.6,t=(i+j)*.21,a=sampleMeadowWind(x,z,t,1.32,false),b=sampleMeadowWind(x,z,t+1/60,1.32,false),c=sampleMeadowWind(x+.3,z+.3,t,1.32,false);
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

test('narrow gusts travel downwind occasionally, never flash the entire field, and use only direct sun for gold',()=>{
 const p=MEADOW_FRONT;assert.ok(p.spacing/p.speed>15);assert.ok(p.edge*2<2.3);
 let active=0,peak=0,maxSpeed=0;const x=46,z=42;for(let t=0;t<p.spacing/p.speed;t+=.02){const crest=sampleMeadowFront(x,z,t);if(crest>.02)active++;peak=Math.max(peak,crest);const a=sampleMeadowWind(x,z,t,1.32),b=sampleMeadowWind(x,z,t+1/60,1.32);maxSpeed=Math.max(maxSpeed,Math.hypot(a[0]-b[0],a[1]-b[1])*60);}
 assert.ok(peak>.66);assert.ok(active*.02<2.2);assert.ok(maxSpeed<.095);
 const origin=[43,-20];updateGrassMotion({time:4,dt:.05,area:'village',player:{x:1,z:1},sun:0,origin});assert.equal(grassUniforms.foxGrassSun.value,0);assert.deepEqual(grassUniforms.foxGrassOrigin.value.toArray(),origin);
 updateGrassMotion({time:5,dt:.05,area:'village',player:{x:1,z:1},sun:1,origin});assert.equal(grassUniforms.foxGrassSun.value,1);
});
