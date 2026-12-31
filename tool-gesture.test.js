import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gesture} from './tool-gesture.js';
import {traje} from './personagens/estacoes.mjs';
import {encodeLook,decodeLook} from './personagens/character-look.mjs';
for(const face of ['F','M'])test('Quatro conjuntos preservam escolhas '+face,()=>{
 for(let i=0;i<4;i++){
 const d=traje(i,face),v=decodeLook(encodeLook({...d,face}));assert.equal(v.season,i+1);assert.equal(v.hat,d.hat);
 assert.deepEqual(decodeLook(encodeLook(v)),v);
 assert.equal(encodeLook({...v,outfit:'original'}).look.season,undefined);
 }
});
test('Gestos finitos, contínuos e neutros nas pontas',()=>{
 for(const tool of ['hoe','hammer','axe','sickle','water','seed','brush','shears','milker','mower','snowShovel']){
  let last=gesture(tool,0);
  for(let n=0;n<=100;n++){
   const a=gesture(tool,n/100);
   for(const k in a){assert.ok(Number.isFinite(a[k]));assert.ok(Math.abs(a[k]-last[k])<.22);if(!n||n===100)assert.ok(Math.abs(a[k])<1e-6)}
   last=a;
  }
 }
 assert.equal(gesture('camera',.5),null)
});
