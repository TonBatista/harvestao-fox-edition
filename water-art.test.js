import test from 'node:test';
import assert from 'node:assert/strict';
import {ShaderLib} from './three.module.js';
import {waterMaterial,waterClock} from './water-art.js';

test('a água do vale compartilha relógio e campo periódico sem ler a tela',()=>{
 const keys=new Set(),maps=new Set(),timers=new Set();
 for(const kind of ['sea','coast','lake','river','fall','pool']){
  const m=waterMaterial(null,0xffffff,kind),s={...ShaderLib.standard,uniforms:{}};
  m.onBeforeCompile(s);
  assert.equal(m.transparent,false);
  assert.equal(m.depthWrite,true);
  assert.equal(m.userData.seasonSurface,'water');
  assert.match(s.vertexShader,/waterPos=position/);
  assert.doesNotMatch(s.fragmentShader,/undefined/);
  if(kind==='river')assert.match(s.fragmentShader,/v-t\*1.25/);
  if(kind==='fall')assert.match(s.fragmentShader,/waterPos.y\*\.086\+t/);
  keys.add(m.customProgramCacheKey());maps.add(s.uniforms.waterField.value);timers.add(s.uniforms.waterTime);
  m.dispose();
 }
 assert.equal(keys.size,6);assert.equal(maps.size,1);assert.equal(timers.size,1);
 assert.equal([...maps][0].image.data.length,65536);
 waterClock(12.75);assert.equal([...timers][0].value,12.75);
});

test('a sombra e a espuma de estacas e barco só existem junto ao píer real da praia',()=>{
 const compile=kind=>{
  const m=waterMaterial(null,0xffffff,kind),s={...ShaderLib.standard,uniforms:{}};
  m.onBeforeCompile(s);
  m.dispose();
  return s;
 };
 const beach=compile('sea'),coast=compile('coast');
 assert.match(beach.fragmentShader,/vec2 peg=/);
 assert.match(beach.fragmentShader,/vec2 boat=/);
 assert.match(beach.fragmentShader,/vec2 deck=/);
 assert.doesNotMatch(coast.fragmentShader,/vec2 (peg|boat|deck)=/);
 for(const shader of [beach,coast]){
  assert.match(shader.vertexShader,/waterUV.x=max\(east,south\)/);
  assert.match(shader.fragmentShader,/foam\+=/);
  assert.match(shader.fragmentShader,/vec3 crest=/);
 }
});
