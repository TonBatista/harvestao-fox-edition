import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';
import {farmAnimalVisual,hedgehogVisual} from './animal-visuals.js';
import {LIVESTOCK,migrateAnimalCare,animalStatus,feedAnimal} from './animal-care.js';
import {freshState,validSave} from './simulation.js';
import {migrateTransport,ringHerd,advanceHerd} from './transport-rules.js';
import {economyState,harvestAnimal} from './rural-economy.js';
import {setToolPacked} from './tool-loadout.js';
import {pastureModel} from './pasture-models.js';
import {createNightVisitors} from './night-visitors.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1});
const read=async n=>{const b=fs.readFileSync(new URL(n+'.glb',import.meta.url));return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')};
const bounds=o=>{o.updateMatrixWorld(true);return new T.Box3().setFromObject(o,true)};
test('Apenas um boi no espaço anterior e a produção das demais vacas continua',()=>{
 const s=freshState();migrateAnimalCare(s);migrateTransport(s);
 const bulls=LIVESTOCK.filter(a=>a.kind==='bull');assert.equal(bulls.length,1);assert.equal(bulls[0].id,'amora');
 assert.equal(animalStatus(s,'amora').name,'Boi');assert.equal(s.animalLocations.amora,'barn');
 economyState(s).tools.milker=true;setToolPacked(s,'milker',true);s.tool='milker';
 for(const id of ['amora','mimosa','estrela']){s.carryingHay=true;assert.ok(feedAnimal(s,id).changed)}
 assert.equal(harvestAnimal(s,'amora').changed,false);
 assert.ok(harvestAnimal(s,'mimosa').changed);assert.equal(s.held,'milk');s.held=null;
 assert.ok(harvestAnimal(s,'estrela').changed);
 const restored=JSON.parse(JSON.stringify(s));migrateAnimalCare(restored);migrateTransport(restored);
 assert.ok(validSave(restored));assert.deepEqual(restored.animalCare,s.animalCare);assert.deepEqual(restored.animalLocations,s.animalLocations);
});
test('Boi e ovelhas têm visual distinto e os assets têm quatro clips, pele independente e chão',async()=>{
 for(const [kind,name] of [['bull','Boi_Magnific_Rig'],['sheep','Ovelha_Magnific_Tosa']]){
  const src=await read(name),root=new T.Group(),fallback=new T.SkinnedMesh();root.add(fallback);
  const a=farmAnimalVisual(root,kind,()=>src),b=farmAnimalVisual(new T.Group(),kind,()=>src);
  await Promise.all([a.request(),b.request()]);assert.ok(a.model);assert.equal(fallback.visible,false);
  const meshes=[];a.model.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
  assert.equal(meshes.length,kind==='sheep'?2:1);assert.notEqual(meshes[0].skeleton.bones[0],b.model.getObjectByName(meshes[0].skeleton.bones[0].name));
  assert.equal(src.animations.length,4);
  for(let i=0;i<30;i++)a.update(.04,true,0,.022);
  const bb=bounds(a.model);assert.ok(bb.min.y>-.015&&bb.min.y<.015,JSON.stringify(bb.min));assert.ok(bb.max.y<2.4);
  const head=a.model.getObjectByName('Cabeca'),body=a.model.getObjectByName('Corpo');assert.ok(head&&body);
  assert.ok(head.getWorldPosition(new T.Vector3()).z>body.getWorldPosition(new T.Vector3()).z);
  a.dispose();assert.equal(root.children.length,1);
 }
 assert.ok(pastureModel('sheep').cow);assert.ok(pastureModel('cow','bull').cow);
});
test('Ouriço usa Walk estacionário, avanço fica com o visitante e modelo aponta +Z',async()=>{
 const src=await read('Ourico_Magnific_Rig');
 const root=new T.Group();root.add(new T.Group());
 const art=hedgehogVisual(root,()=>src);await art.request();assert.ok(art.model);
 const walk=src.animations.find(a=>a.name==='Walk'),advance=src.animations.find(a=>a.name==='Avancar');assert.ok(walk&&advance);
 const body=art.model.getObjectByName('Corpo'),nose=art.model.getObjectByName('Focinho');assert.ok(nose.getWorldPosition(new T.Vector3()).z>body.getWorldPosition(new T.Vector3()).z);
 for(let i=0;i<40;i++){root.position.z+=.015;art.update(.02,.015)}
 assert.ok(Math.abs(root.position.z-.6)<1e-6);const bb=bounds(art.model);assert.ok(Math.abs(bb.min.y)<.03);
 art.dispose();
 const s=freshState();s.day=6;s.minutes=1210;const scene=new T.Scene(),vis=createNightVisitors(scene,s);
 for(let i=0;i<70;i++)vis.update(.1,{area:'farm',player:{x:0,z:0},bounds:[-8,8,-8,8]});
 assert.ok(vis.status.active);assert.equal(vis.status.species,'hedgehog');
 const before={x:vis.status.x,z:vis.status.z};for(let i=0;i<30;i++)vis.update(.1,{area:'farm',player:{x:0,z:0}});
 assert.ok(Math.hypot(vis.status.x-before.x,vis.status.z-before.z)>0);assert.ok(vis.dismiss().changed);
 for(let i=0;i<150;i++)vis.update(.1,{area:'farm',player:{x:0,z:0}});
 assert.equal(vis.status.active,false);vis.dispose();
});
