import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';
import {cowVisual,farmAnimalVisual} from './animal-visuals.js?v=0.61.11';
import {freshState,validSave} from './simulation.js';
import {migrateAnimalCare,animalStatus,feedAnimal,woolDaysRemaining} from './animal-care.js?v=0.61.11';
import {economyState,harvestAnimal} from './rural-economy.js?v=0.61.11';
import {setToolPacked} from './tool-loadout.js';
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});
const read=async name=>{const b=fs.readFileSync(new URL(name+'.glb',import.meta.url));return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')};
test('Vaca perde exatamente 15% da escala anterior e a raiz da cauda tem X centralizado',async()=>{
 const src=await read('Vaca_Magnific_Cauda_Centro'),art=cowVisual(new T.Group(),()=>src);
 await art.request();assert.ok(art.model);
 assert.ok(Math.abs(art.model.scale.x-.93*1.5*.85)<1e-8);
 const tail=art.model.getObjectByName('Cauda01'),body=art.model.getObjectByName('Corpo');assert.ok(tail&&body);
 art.model.updateMatrixWorld(true);const p=tail.getWorldPosition(new T.Vector3()),q=body.getWorldPosition(new T.Vector3());
 assert.ok(Math.abs(p.x-q.x)<.02,JSON.stringify(p));assert.ok(p.z<q.z);
 for(let i=0;i<75;i++){art.update(.04,true);art.model.updateMatrixWorld(true);assert.ok(Math.abs(tail.getWorldPosition(p).x-body.getWorldPosition(q).x)<.07)}
});
test('Tosquia individual, sete dias de crescimento e persistência, inclusive na troca de estação',async()=>{
 let s=freshState();s.day=27;migrateAnimalCare(s);economyState(s).tools.shears=true;setToolPacked(s,'shears',true);s.tool='shears';s.carryingHay=true;assert.ok(feedAnimal(s,'nuvem').changed);
 assert.equal(woolDaysRemaining(s,'nuvem'),0);
 assert.ok(harvestAnimal(s,'nuvem').changed);assert.equal(s.held,'wool');s.held=null;assert.equal(woolDaysRemaining(s,'nuvem'),7);assert.equal(woolDaysRemaining(s,'algodao'),0);assert.equal(harvestAnimal(s,'nuvem').changed,false);
 const src=await read('Ovelha_Magnific_Tosa'),a=farmAnimalVisual(new T.Group(),'sheep',()=>src),b=farmAnimalVisual(new T.Group(),'sheep',()=>src);
 a.setSheared(woolDaysRemaining(s,'nuvem')>0);await Promise.all([a.request(),b.request()]);assert.ok(a.model&&b.model);
 const woolA=a.model.getObjectByName('Ovelha_La'),woolB=b.model.getObjectByName('Ovelha_La'),body=a.model.getObjectByName('Ovelha_Corpo');
 assert.ok(woolA&&!woolA.visible&&woolB.visible&&body.visible);
 assert.ok(body.isSkinnedMesh&&woolA.isSkinnedMesh);
 s=JSON.parse(JSON.stringify(s));migrateAnimalCare(s);assert.ok(validSave(s));assert.equal(woolDaysRemaining(s,'nuvem'),7);
 s.season=1;s.day=3;assert.equal(woolDaysRemaining(s,'nuvem'),1);a.setSheared(woolDaysRemaining(s,'nuvem')>0);assert.equal(woolA.visible,false);
 s.day=4;assert.equal(woolDaysRemaining(s,'nuvem'),0);a.setSheared(false);assert.equal(woolA.visible,true);
});
